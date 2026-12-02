export const BMP_WIDTH = 200;
export const BMP_HEIGHT = 100;
export const BMP_HEADER_SIZE = 54;
export const PIXEL_DATA_SIZE = BMP_WIDTH * BMP_HEIGHT * 3; // 60,000 bytes

export interface StegoResult {
  coverBytes: Uint8Array; // 60,000 bytes (BGR)
  stegoBytes: Uint8Array; // 60,000 bytes (BGR)
  coverBmpFile: Uint8Array; // 60,054 bytes (Header + Pixels)
  stegoBmpFile: Uint8Array; // 60,054 bytes (Header + Pixels)
  message: string;
  bits: number[];
  bitCount: number;
  changedByteCount: number;
  maxDiff: number;
  first12Before: number[];
  first12After: number[];
  decodedMessage: string;
}

export function toBinary8(num: number): string {
  return (num & 0xff).toString(2).padStart(8, '0');
}

export function validateAsciiMessage(text: string): { valid: boolean; invalidChars: string[] } {
  const invalid: string[] = [];
  for (const ch of text) {
    if (ch.charCodeAt(0) > 127) {
      if (!invalid.includes(ch)) invalid.push(ch);
    }
  }
  return {
    valid: invalid.length === 0,
    invalidChars: invalid,
  };
}

export function buildBmpHeader(pixelByteLength: number, width = BMP_WIDTH, height = BMP_HEIGHT): Uint8Array {
  const header = new Uint8Array(BMP_HEADER_SIZE);
  const view = new DataView(header.buffer);

  // BITMAPFILEHEADER (14 bytes): b"BM" + <IHHI
  header[0] = 0x42; // 'B'
  header[1] = 0x4d; // 'M'
  view.setUint32(2, BMP_HEADER_SIZE + pixelByteLength, true);
  view.setUint16(6, 0, true);
  view.setUint16(8, 0, true);
  view.setUint32(10, BMP_HEADER_SIZE, true);

  // BITMAPINFOHEADER (40 bytes): <IiiHHIIiiII
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true); // planes
  view.setUint16(28, 24, true); // 24-bit
  view.setUint32(30, 0, true); // BI_RGB
  view.setUint32(34, pixelByteLength, true);
  view.setInt32(38, 2835, true);
  view.setInt32(42, 2835, true);
  view.setUint32(46, 0, true);
  view.setUint32(50, 0, true);

  return header;
}

export function generateCoverPixels(): Uint8Array {
  const veri = new Uint8Array(PIXEL_DATA_SIZE);
  let idx = 0;
  for (let y = 0; y < BMP_HEIGHT; y++) {
    for (let x = 0; x < BMP_WIDTH; x++) {
      veri[idx++] = x % 256; // B
      veri[idx++] = (2 * y) % 256; // G
      veri[idx++] = (x + y) % 256; // R
    }
  }
  return veri;
}

export function encodeStegoMessage(message: string): StegoResult {
  const validation = validateAsciiMessage(message);
  if (!validation.valid) {
    throw new Error(
      `UnicodeEncodeError: 'ascii' codec can't encode character(s) (${validation.invalidChars.join(', ')})`
    );
  }

  const maxChars = Math.floor(PIXEL_DATA_SIZE / 8) - 1; // 7499
  if (message.length > maxChars) {
    throw new Error(`Mesaj kapasiteyi (${maxChars} karakter) aşıyor.`);
  }

  const coverBytes = generateCoverPixels();
  const bits: number[] = [];

  for (let c = 0; c < message.length; c++) {
    const code = message.charCodeAt(c);
    for (let i = 7; i >= 0; i--) {
      bits.push((code >> i) & 1);
    }
  }
  // Null terminator byte (0x00)
  for (let i = 7; i >= 0; i--) {
    bits.push(0);
  }

  const stegoBytes = new Uint8Array(coverBytes);
  for (let i = 0; i < bits.length; i++) {
    stegoBytes[i] = (stegoBytes[i] & 0b11111110) | bits[i];
  }

  let changedByteCount = 0;
  let maxDiff = 0;
  for (let i = 0; i < coverBytes.length; i++) {
    const diff = Math.abs(coverBytes[i] - stegoBytes[i]);
    if (diff > 0) changedByteCount++;
    if (diff > maxDiff) maxDiff = diff;
  }

  const header = buildBmpHeader(PIXEL_DATA_SIZE);
  const coverBmpFile = new Uint8Array(BMP_HEADER_SIZE + PIXEL_DATA_SIZE);
  coverBmpFile.set(header, 0);
  coverBmpFile.set(coverBytes, BMP_HEADER_SIZE);

  const stegoBmpFile = new Uint8Array(BMP_HEADER_SIZE + PIXEL_DATA_SIZE);
  stegoBmpFile.set(header, 0);
  stegoBmpFile.set(stegoBytes, BMP_HEADER_SIZE);

  const decodedMessage = decodeLsbFromPixels(stegoBytes);

  return {
    coverBytes,
    stegoBytes,
    coverBmpFile,
    stegoBmpFile,
    message,
    bits,
    bitCount: bits.length,
    changedByteCount,
    maxDiff,
    first12Before: Array.from(coverBytes.slice(0, 12)),
    first12After: Array.from(stegoBytes.slice(0, 12)),
    decodedMessage,
  };
}

export function decodeLsbFromPixels(pixelBytes: Uint8Array, maxBytesToRead = 256): { text: string; rawBytes: number[]; foundNull: boolean }['text'] {
  return decodeLsbDetailed(pixelBytes, maxBytesToRead).text;
}

export function decodeLsbDetailed(
  pixelBytes: Uint8Array,
  maxBytesToRead = 256
): { text: string; rawBytes: number[]; foundNull: boolean } {
  const rawBytes: number[] = [];
  let foundNull = false;

  for (let i = 0; i <= pixelBytes.length - 8; i += 8) {
    let bayt = 0;
    for (let j = 0; j < 8; j++) {
      bayt = (bayt << 1) | (pixelBytes[i + j] & 1);
    }
    if (bayt === 0) {
      foundNull = true;
      break;
    }
    rawBytes.push(bayt);
    if (rawBytes.length >= maxBytesToRead) break;
  }

  const text = rawBytes
    .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : `\\x${b.toString(16).padStart(2, '0')}`))
    .join('');

  return { text, rawBytes, foundNull };
}

/**
 * Renders 200x100 BGR bottom-up BMP pixels onto a Canvas 2D context.
 * Note: In BMP with positive height, row 0 in pixel data is the bottom row visually.
 */
export function renderBgrPixelsToCanvas(
  canvas: HTMLCanvasElement,
  pixelBytes: Uint8Array,
  compareAgainst?: Uint8Array
): void {
  canvas.width = BMP_WIDTH;
  canvas.height = BMP_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const imgData = ctx.createImageData(BMP_WIDTH, BMP_HEIGHT);
  const data = imgData.data;

  for (let y = 0; y < BMP_HEIGHT; y++) {
    const visualRow = BMP_HEIGHT - 1 - y;
    for (let x = 0; x < BMP_WIDTH; x++) {
      const srcIdx = (y * BMP_WIDTH + x) * 3;
      const dstIdx = (visualRow * BMP_WIDTH + x) * 4;

      if (compareAgainst) {
        const diffB = Math.abs(pixelBytes[srcIdx] - compareAgainst[srcIdx]);
        const diffG = Math.abs(pixelBytes[srcIdx + 1] - compareAgainst[srcIdx + 1]);
        const diffR = Math.abs(pixelBytes[srcIdx + 2] - compareAgainst[srcIdx + 2]);
        const changed = diffB > 0 || diffG > 0 || diffR > 0;
        if (changed) {
          // Highlight modified pixels brightly in amplified diff mode
          data[dstIdx] = 220;
          data[dstIdx + 1] = 38;
          data[dstIdx + 2] = 38;
          data[dstIdx + 3] = 255;
        } else {
          data[dstIdx] = Math.round(pixelBytes[srcIdx + 2] * 0.25);
          data[dstIdx + 1] = Math.round(pixelBytes[srcIdx + 1] * 0.25);
          data[dstIdx + 2] = Math.round(pixelBytes[srcIdx] * 0.25);
          data[dstIdx + 3] = 255;
        }
      } else {
        data[dstIdx] = pixelBytes[srcIdx + 2]; // R
        data[dstIdx + 1] = pixelBytes[srcIdx + 1]; // G
        data[dstIdx + 2] = pixelBytes[srcIdx]; // B
        data[dstIdx + 3] = 255; // A
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Simulates saving stego.bmp as JPEG and reading back the pixel bytes in BMP order (S3 experiment).
 */
export async function simulateJpegRoundtrip(
  stegoPixelBytes: Uint8Array,
  quality = 0.9
): Promise<{ jpegDataUrl: string; corruptedPixels: Uint8Array; decoded: ReturnType<typeof decodeLsbDetailed> }> {
  const offscreen = document.createElement('canvas');
  renderBgrPixelsToCanvas(offscreen, stegoPixelBytes);
  const jpegDataUrl = offscreen.toDataURL('image/jpeg', quality);

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = jpegDataUrl;
  });

  const readCanvas = document.createElement('canvas');
  readCanvas.width = BMP_WIDTH;
  readCanvas.height = BMP_HEIGHT;
  const ctx = readCanvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context not available');
  ctx.drawImage(img, 0, 0);
  const rgba = ctx.getImageData(0, 0, BMP_WIDTH, BMP_HEIGHT).data;

  // Convert back to bottom-up BGR byte array
  const corruptedPixels = new Uint8Array(PIXEL_DATA_SIZE);
  for (let y = 0; y < BMP_HEIGHT; y++) {
    const visualRow = BMP_HEIGHT - 1 - y;
    for (let x = 0; x < BMP_WIDTH; x++) {
      const rgbaIdx = (visualRow * BMP_WIDTH + x) * 4;
      const bgrIdx = (y * BMP_WIDTH + x) * 3;
      corruptedPixels[bgrIdx] = rgba[rgbaIdx + 2];
      corruptedPixels[bgrIdx + 1] = rgba[rgbaIdx + 1];
      corruptedPixels[bgrIdx + 2] = rgba[rgbaIdx];
    }
  }

  const decoded = decodeLsbDetailed(corruptedPixels, 24);
  return { jpegDataUrl, corruptedPixels, decoded };
}
