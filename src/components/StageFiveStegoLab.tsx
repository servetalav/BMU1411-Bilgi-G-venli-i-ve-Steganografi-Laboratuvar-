import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileCode2,
  Play,
  Terminal,
  Upload,
} from 'lucide-react';
import {
  COMMON_ERRORS,
  PYTHON_COZ_CODE,
  PYTHON_STEGO_CODE,
  STAGE5_DISCUSSION,
} from '../data/labContent';
import type { StageFiveMeasurements } from '../types/lab';
import {
  BMP_HEADER_SIZE,
  decodeLsbDetailed,
  encodeStegoMessage,
  renderBgrPixelsToCanvas,
  simulateJpegRoundtrip,
  toBinary8,
  validateAsciiMessage,
  type StegoResult,
} from '../utils/bmpStego';
import { DiscussionPrompt } from './DiscussionPrompt';

interface StageFiveStegoLabProps {
  measurements: StageFiveMeasurements;
  s1: string;
  s2: string;
  s3: string;
  onUpdateMeasurements: (patch: Partial<StageFiveMeasurements>) => void;
  onUpdateS1: (val: string) => void;
  onUpdateS2: (val: string) => void;
  onUpdateS3: (val: string) => void;
  onOpenReport: () => void;
}

function triggerDownload(filename: string, content: Uint8Array | string, mimeType: string) {
  const blobPart =
    typeof content === 'string' ? content : new Uint8Array(content).buffer;
  const blob = new Blob([blobPart], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function StageFiveStegoLab({
  measurements,
  s1,
  s2,
  s3,
  onUpdateMeasurements,
  onUpdateS1,
  onUpdateS2,
  onUpdateS3,
  onOpenReport,
}: StageFiveStegoLabProps) {
  const [messageInput, setMessageInput] = useState<string>('BEU-2026');
  const [activeResult, setActiveResult] = useState<StegoResult>(() => encodeStegoMessage('BEU-2026'));
  const [decodedOutput, setDecodedOutput] = useState<string | null>(null);
  const [showAmplifiedDiff, setShowAmplifiedDiff] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'stego' | 'coz'>('stego');
  const [copiedCode, setCopiedCode] = useState(false);
  const [inspectCharIdx, setInspectCharIdx] = useState<number | 'first12'>('first12');
  const [uploadedBmpResult, setUploadedBmpResult] = useState<{
    filename: string;
    size: number;
    decoded: string;
    error?: string;
  } | null>(null);
  const [jpegTest, setJpegTest] = useState<{
    jpegDataUrl: string;
    decodedText: string;
    first12Corrupted: number[];
    changedFromStego: number;
  } | null>(null);

  const coverCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stegoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const asciiCheck = useMemo(() => validateAsciiMessage(messageInput), [messageInput]);

  useEffect(() => {
    if (coverCanvasRef.current) {
      renderBgrPixelsToCanvas(coverCanvasRef.current, activeResult.coverBytes);
    }
    if (stegoCanvasRef.current) {
      renderBgrPixelsToCanvas(
        stegoCanvasRef.current,
        activeResult.stegoBytes,
        showAmplifiedDiff ? activeResult.coverBytes : undefined
      );
    }
  }, [activeResult, showAmplifiedDiff]);

  const handleRunStego = () => {
    if (!asciiCheck.valid) return;
    const res = encodeStegoMessage(messageInput);
    setActiveResult(res);
    setDecodedOutput(null);
    setJpegTest(null);
    setInspectCharIdx('first12');
  };

  const handleRunCoz = () => {
    setDecodedOutput(activeResult.decodedMessage);
  };

  const handleUploadBmp = async (file: File | undefined) => {
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    if (bytes.length <= BMP_HEADER_SIZE || bytes[0] !== 0x42 || bytes[1] !== 0x4d) {
      setUploadedBmpResult({
        filename: file.name,
        size: bytes.length,
        decoded: '',
        error: 'Geçerli bir 24-bit BMP dosyası değil (BM başlığı veya piksel verisi eksik).',
      });
      return;
    }
    const pixelData = bytes.slice(BMP_HEADER_SIZE);
    const decoded = decodeLsbDetailed(pixelData, 512);
    setUploadedBmpResult({
      filename: file.name,
      size: bytes.length,
      decoded: decoded.foundNull
        ? decoded.text || '(Boş mesaj)'
        : `${decoded.text} (Bitiş baytı 0x00 bulunamadı)`,
    });
  };

  const handleRunJpegExperiment = async () => {
    const sim = await simulateJpegRoundtrip(activeResult.stegoBytes, 0.9);
    let diffCount = 0;
    for (let i = 0; i < activeResult.stegoBytes.length; i++) {
      if (sim.corruptedPixels[i] !== activeResult.stegoBytes[i]) diffCount++;
    }
    setJpegTest({
      jpegDataUrl: sim.jpegDataUrl,
      decodedText: sim.decoded.text || '(Boş veya ilk bayt 0x00 oldu)',
      first12Corrupted: Array.from(sim.corruptedPixels.slice(0, 12)),
      changedFromStego: diffCount,
    });
  };

  const handleSaveToMeasurementTable = () => {
    const isBaseline = activeResult.message === 'BEU-2026';
    if (isBaseline) {
      onUpdateMeasurements({
        beuBitCount: String(activeResult.bitCount),
        beuChangedBytes: `${activeResult.changedByteCount} / 60000`,
        beuMaxDiff: String(activeResult.maxDiff),
        beuVisualDiff: 'Hayır (gözle fark edilmiyor)',
        beuDecoded: activeResult.decodedMessage,
      });
    } else {
      onUpdateMeasurements({
        customName: activeResult.message,
        customBitCount: String(activeResult.bitCount),
        customChangedBytes: `${activeResult.changedByteCount} / 60000`,
        customMaxDiff: String(activeResult.maxDiff),
        customVisualDiff: 'Hayır (gözle fark edilmiyor)',
        customDecoded: activeResult.decodedMessage,
      });
    }
  };

  const handleCopyCode = async () => {
    const code = activeCodeTab === 'stego' ? PYTHON_STEGO_CODE : PYTHON_COZ_CODE;
    await navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Aşama 5 · Süre: 20 dk · Bireysel Çalışma
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              24-Bit BMP Resme Mesaj Gizleme ve Çözme Laboratuvarı
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Föydeki <span className="font-mono font-medium text-slate-900">stego.py</span> ve{' '}
              <span className="font-mono font-medium text-slate-900">coz.py</span> algoritması tarayıcı içinde gerçek 60.054 baytlık BMP dosyaları üzerinde çalışır.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                triggerDownload('resim.bmp', activeResult.coverBmpFile, 'image/bmp')
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>resim.bmp İndir</span>
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDownload('stego.bmp', activeResult.stegoBmpFile, 'image/bmp')
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>stego.bmp İndir</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Interactive Stage */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                <div className="flex-1 space-y-1.5">
                  <label
                    htmlFor="stego-msg-input"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Gizlenecek Mesaj (Yalnızca ASCII karakterler · Örn. BEU-2026 veya Adınız)
                  </label>
                  <input
                    id="stego-msg-input"
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Örn. BEU-2026"
                    className={`w-full rounded-lg border bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:outline-none ${
                      asciiCheck.valid
                        ? 'border-slate-200 focus:border-teal-600'
                        : 'border-red-400 focus:border-red-500'
                    }`}
                  />
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setMessageInput('BEU-2026')}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    BEU-2026
                  </button>
                  <button
                    type="button"
                    onClick={handleRunStego}
                    disabled={!asciiCheck.valid}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>stego.py Çalıştır</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRunCoz}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-900 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>coz.py Çalıştır</span>
                  </button>
                </div>
              </div>

              {!asciiCheck.valid && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-mono font-semibold">UnicodeEncodeError:</span> Mesajda Türkçe veya ASCII dışı karakter tespit edildi ({asciiCheck.invalidChars.join(', ')}). Lütfen ç, ğ, ı, ö, ş, ü yerine c, g, i, o, s, u kullanın.
                  </div>
                </div>
              )}
            </div>

            {/* Visual Comparison Canvas */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-slate-900">
                  Görsel Karşılaştırma (200 × 100 piksel · 24-bit BMP)
                </div>
                <button
                  type="button"
                  onClick={() => setShowAmplifiedDiff((prev) => !prev)}
                  className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                    showAmplifiedDiff
                      ? 'border-red-300 bg-red-50 text-red-800'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {showAmplifiedDiff
                    ? 'Fark Vurgusu Açık (Kırmızı = Değişen Piksel)'
                    : 'Değişen Pikselleri Vurgula'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="font-mono font-semibold text-slate-900">resim.bmp</span>
                    <span>Örtü Nesnesi</span>
                  </div>
                  <canvas
                    ref={coverCanvasRef}
                    className="w-full aspect-[2/1] rounded-lg border border-slate-200 [image-rendering:pixelated]"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="font-mono font-semibold text-slate-900">stego.bmp</span>
                    <span>Stego Nesne</span>
                  </div>
                  <canvas
                    ref={stegoCanvasRef}
                    className="w-full aspect-[2/1] rounded-lg border border-slate-200 [image-rendering:pixelated]"
                  />
                </div>
              </div>
              <p className="text-xs text-slate-500">
                Not: Değişiklik yalnızca en alt satırdaki ilk {activeResult.bitCount} baytın son bitinde (±1) gerçekleşir; fark vurgusu açılmadıkça insan gözü iki resmi ayırt edemez.
              </p>
            </div>

            {/* Interactive Bit-Level Byte Inspector */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-900">
                  Piksel Baytı ve Bit İnceleyici
                </h3>
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setInspectCharIdx('first12')}
                    className={`rounded-md px-2 py-1 font-mono text-[11px] transition-colors ${
                      inspectCharIdx === 'first12'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    İlk 12
                  </button>
                  {Array.from(activeResult.message)
                    .concat(['\\0'])
                    .map((ch, idx) => (
                      <button
                        key={`${ch}-${idx}`}
                        type="button"
                        onClick={() => setInspectCharIdx(idx)}
                        className={`rounded-md px-2 py-1 font-mono text-[11px] transition-colors ${
                          inspectCharIdx === idx
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {ch === ' ' ? '␣' : ch}
                      </button>
                    ))}
                </div>
              </div>

              {(() => {
                const startOffset = inspectCharIdx === 'first12' ? 0 : inspectCharIdx * 8;
                const count = inspectCharIdx === 'first12' ? 12 : 8;
                const beforeSlice = Array.from(
                  activeResult.coverBytes.slice(startOffset, startOffset + count)
                );
                const afterSlice = Array.from(
                  activeResult.stegoBytes.slice(startOffset, startOffset + count)
                );
                const charLabel =
                  inspectCharIdx === 'first12'
                    ? `İlk 12 bayt`
                    : inspectCharIdx < activeResult.message.length
                    ? `'${activeResult.message[inspectCharIdx]}' (ASCII ${activeResult.message.charCodeAt(
                        inspectCharIdx
                      )} = ${toBinary8(activeResult.message.charCodeAt(inspectCharIdx))})`
                    : `Bitiş baytı \\x00 (0 = 00000000)`;

                return (
                  <>
                    <div className="text-[11px] font-mono text-slate-500">{charLabel}</div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-center border-collapse font-mono text-xs tabular-nums">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="py-1.5 px-2 text-left">Bayt</th>
                            {beforeSlice.map((_, idx) => (
                              <th key={idx} className="py-1.5 px-1.5">
                                #{startOffset + idx}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          <tr>
                            <td className="py-2 px-2 text-left font-sans font-medium text-slate-600">
                              Önce
                            </td>
                            {beforeSlice.map((val, idx) => (
                              <td key={idx} className="py-2 px-1.5 text-slate-800">
                                <div>{val}</div>
                                <div className="text-[10px] text-slate-400">{toBinary8(val)}</div>
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="py-2 px-2 text-left font-sans font-medium text-slate-600">
                              Sonra
                            </td>
                            {afterSlice.map((val, idx) => {
                              const changed = val !== beforeSlice[idx];
                              const bin = toBinary8(val);
                              return (
                                <td
                                  key={idx}
                                  className={`py-2 px-1.5 ${
                                    changed
                                      ? 'bg-teal-50 font-semibold text-teal-900'
                                      : 'text-slate-700'
                                  }`}
                                >
                                  <div>{val}</div>
                                  <div className="text-[10px]">
                                    <span className="text-slate-400">{bin.slice(0, 7)}</span>
                                    <span
                                      className={
                                        changed ? 'text-teal-700 underline' : 'text-slate-700'
                                      }
                                    >
                                      {bin[7]}
                                    </span>
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Right Terminal Output + Python Code + JPEG Experiment */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-slate-100 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <span className="text-xs font-medium text-slate-300">Program Çıktısı</span>
                <button
                  type="button"
                  onClick={handleSaveToMeasurementTable}
                  className="rounded-md bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-500 transition-colors"
                >
                  Ölçüm Tablosuna Aktar
                </button>
              </div>
              <pre className="font-mono text-xs leading-relaxed text-emerald-300 overflow-x-auto whitespace-pre-wrap">
{`Gizlenen bit sayisi: ${activeResult.bitCount}
Degisen bayt sayisi: ${activeResult.changedByteCount} / 60000
En buyuk deger farki: ${activeResult.maxDiff}
Ilk 12 bayt (once):  [${activeResult.first12Before.join(', ')}]
Ilk 12 bayt (sonra): [${activeResult.first12After.join(', ')}]`}
              </pre>
              {decodedOutput !== null && (
                <div className="border-t border-slate-800 pt-2.5 font-mono text-xs text-sky-300">
                  <div>&gt; python coz.py</div>
                  <div className="mt-1 font-semibold text-white">
                    Gizli mesaj: {decodedOutput}
                  </div>
                </div>
              )}
            </div>

            {/* Local BMP Upload Decoder */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Dışarıdan BMP Dosyası Çöz (coz.py)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Python ile bilgisayarınızda ürettiğiniz bir stego.bmp dosyasını yükleyip doğrulayın.
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".bmp,image/bmp"
                  onChange={(e) => handleUploadBmp(e.target.files?.[0])}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>.bmp Yükle</span>
                </button>
              </div>

              {uploadedBmpResult && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                  <div className="font-mono text-slate-600">
                    {uploadedBmpResult.filename} ({uploadedBmpResult.size.toLocaleString('tr-TR')} bayt)
                  </div>
                  {uploadedBmpResult.error ? (
                    <div className="text-red-700 font-medium">{uploadedBmpResult.error}</div>
                  ) : (
                    <div className="font-mono font-semibold text-teal-800">
                      Gizli mesaj: {uploadedBmpResult.decoded}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* S3 JPEG Lossy Compression Simulator */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    JPEG Sıkıştırma Deneyi (S3)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    stego.bmp dosyasını kayıplı JPEG formatına çevirip coz.py ile okumayı deneyin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRunJpegExperiment}
                  className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 whitespace-nowrap shrink-0"
                >
                  JPEG'e Çevir ve Çöz
                </button>
              </div>

              {jpegTest && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-mono tabular-nums text-slate-700">
                    <span>Değişen piksel baytı:</span>
                    <strong className="text-red-700">{jpegTest.changedFromStego} / 60000</strong>
                  </div>
                  <div className="font-mono text-[11px] text-slate-600 break-all">
                    İlk 12 bayt (JPEG sonrası): [{jpegTest.first12Corrupted.join(', ')}]
                  </div>
                  <div className="rounded border border-red-200 bg-red-50 px-2.5 py-2 font-mono text-red-900">
                    coz.py çıktısı: {jpegTest.decodedText}
                  </div>
                </div>
              )}
            </div>

            {/* Python Source Code Viewer */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveCodeTab('stego')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-mono font-medium transition-colors ${
                      activeCodeTab === 'stego'
                        ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    stego.py
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCodeTab('coz')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-mono font-medium transition-colors ${
                      activeCodeTab === 'coz'
                        ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    coz.py
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(
                        activeCodeTab === 'stego' ? 'stego.py' : 'coz.py',
                        activeCodeTab === 'stego' ? PYTHON_STEGO_CODE : PYTHON_COZ_CODE,
                        'text/x-python'
                      )
                    }
                    className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200/60"
                  >
                    İndir
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200/60"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-teal-700" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'Kopyalandı' : 'Kopyala'}</span>
                  </button>
                </div>
              </div>
              <pre className="p-3.5 font-mono text-[11px] leading-relaxed text-slate-800 bg-white overflow-x-auto max-h-72">
                {activeCodeTab === 'stego' ? PYTHON_STEGO_CODE : PYTHON_COZ_CODE}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Measurement Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Ölçüm Karşılaştırma Tablosu ("BEU-2026" ve Kendi Adınız)
          </h3>
          <span className="text-xs text-slate-500">
            Yukarıdaki konsoldan "Ölçüm Tablosuna Aktar" ile otomatik doldurabilirsiniz.
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-700">
                <th className="py-2.5 px-4 w-64">Ölçüm</th>
                <th className="py-2.5 px-4">"BEU-2026"</th>
                <th className="py-2.5 px-4">
                  <div className="flex items-center gap-2">
                    <span>Kendi Adınız:</span>
                    <input
                      type="text"
                      value={measurements.customName}
                      onChange={(e) => onUpdateMeasurements({ customName: e.target.value })}
                      placeholder="Örn. Ahmet Yilmaz"
                      className="rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs font-normal text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-800">Gizlenen bit sayısı</td>
                <td className="py-2.5 px-4">
                  <input
                    type="text"
                    value={measurements.beuBitCount}
                    onChange={(e) => onUpdateMeasurements({ beuBitCount: e.target.value })}
                    placeholder="72"
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs"
                  />
                </td>
                <td className="py-2.5 px-4">
                  <input
                    type="text"
                    value={measurements.customBitCount}
                    onChange={(e) => onUpdateMeasurements({ customBitCount: e.target.value })}
                    placeholder="Örn. 104"
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs"
                  />
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-800">Değişen bayt sayısı</td>
                <td className="py-2.5 px-4">
                  <input
                    type="text"
                    value={measurements.beuChangedBytes}
                    onChange={(e) => onUpdateMeasurements({ beuChangedBytes: e.target.value })}
                    placeholder="31 / 60000"
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs"
                  />
                </td>
                <td className="py-2.5 px-4">
                  <input
                    type="text"
                    value={measurements.customChangedBytes}
                    onChange={(e) => onUpdateMeasurements({ customChangedBytes: e.target.value })}
                    placeholder="... / 60000"
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs"
                  />
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-800">En büyük değer farkı</td>
                <td className="py-2.5 px-4">
                  <input
                    type="text"
                    value={measurements.beuMaxDiff}
                    onChange={(e) => onUpdateMeasurements({ beuMaxDiff: e.target.value })}
                    placeholder="1"
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs"
                  />
                </td>
                <td className="py-2.5 px-4">
                  <input
                    type="text"
                    value={measurements.customMaxDiff}
                    onChange={(e) => onUpdateMeasurements({ customMaxDiff: e.target.value })}
                    placeholder="1"
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs"
                  />
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-800">İki resim arasında gözle fark görülüyor mu?</td>
                <td className="py-2.5 px-4">
                  <input
                    type="text"
                    value={measurements.beuVisualDiff}
                    onChange={(e) => onUpdateMeasurements({ beuVisualDiff: e.target.value })}
                    placeholder="Hayır"
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
                  />
                </td>
                <td className="py-2.5 px-4">
                  <input
                    type="text"
                    value={measurements.customVisualDiff}
                    onChange={(e) => onUpdateMeasurements({ customVisualDiff: e.target.value })}
                    placeholder="Hayır"
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
                  />
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 font-medium text-slate-800">coz.py çıktısı</td>
                <td className="py-2.5 px-4">
                  <input
                    type="text"
                    value={measurements.beuDecoded}
                    onChange={(e) => onUpdateMeasurements({ beuDecoded: e.target.value })}
                    placeholder="BEU-2026"
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs"
                  />
                </td>
                <td className="py-2.5 px-4">
                  <input
                    type="text"
                    value={measurements.customDecoded}
                    onChange={(e) => onUpdateMeasurements({ customDecoded: e.target.value })}
                    placeholder="Adınız"
                    className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-base font-semibold text-slate-900">Tartışma Soruları (Aşama 5)</h3>
        <DiscussionPrompt
          question={STAGE5_DISCUSSION.s1Question}
          value={s1}
          onChange={onUpdateS1}
          modelAnswer={STAGE5_DISCUSSION.s1ModelAnswer}
        />
        <DiscussionPrompt
          question={STAGE5_DISCUSSION.s2Question}
          value={s2}
          onChange={onUpdateS2}
          modelAnswer={STAGE5_DISCUSSION.s2ModelAnswer}
        />
        <DiscussionPrompt
          question={STAGE5_DISCUSSION.s3Question}
          value={s3}
          onChange={onUpdateS3}
          modelAnswer={STAGE5_DISCUSSION.s3ModelAnswer}
        />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <h3 className="text-base font-semibold text-slate-900">Sık Karşılaşılan Hatalar</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {COMMON_ERRORS.map((err) => (
            <div key={err.title} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-1">
              <div className="font-mono text-xs font-semibold text-slate-900">{err.title}</div>
              <p className="text-xs text-slate-600 leading-relaxed">{err.cause}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onOpenReport}
          className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
        >
          Föy Raporunu Görüntüle ve İndir
        </button>
      </div>
    </div>
  );
}
