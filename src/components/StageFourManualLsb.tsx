import { useState } from 'react';
import { CheckCircle2, Eye, RotateCcw, XCircle } from 'lucide-react';
import {
  INITIAL_STAGE4_ROWS,
  STAGE4_DISCUSSION,
  STAGE4_ORIGINAL_BYTES,
} from '../data/labContent';
import type { ManualLsbRow } from '../types/lab';
import { toBinary8 } from '../utils/bmpStego';
import { DiscussionPrompt } from './DiscussionPrompt';

interface StageFourManualLsbProps {
  targetChar: string;
  rows: ManualLsbRow[];
  s1: string;
  s2: string;
  onChangeTargetChar: (char: string) => void;
  onUpdateRow: (byteIndex: number, patch: Partial<ManualLsbRow>) => void;
  onFillSolution: (rows: ManualLsbRow[]) => void;
  onResetRows: () => void;
  onUpdateS1: (val: string) => void;
  onUpdateS2: (val: string) => void;
  onNextStage: () => void;
}

export function StageFourManualLsb({
  targetChar,
  rows,
  s1,
  s2,
  onChangeTargetChar,
  onUpdateRow,
  onFillSolution,
  onResetRows,
  onUpdateS1,
  onUpdateS2,
  onNextStage,
}: StageFourManualLsbProps) {
  const [checked, setChecked] = useState(false);

  const safeChar = targetChar && targetChar.charCodeAt(0) <= 127 ? targetChar : 'K';
  const asciiCode = safeChar.charCodeAt(0);
  const targetBits = toBinary8(asciiCode).split('');

  const expectedForRow = (idx: number) => {
    const orig = STAGE4_ORIGINAL_BYTES[idx];
    const origBin = toBinary8(orig);
    const msgBit = targetBits[idx];
    const newBin = origBin.slice(0, 7) + msgBit;
    const newDec = parseInt(newBin, 2);
    const isChanged = newDec !== orig ? 'Evet' : 'Hayır';
    return { origBin, msgBit, newBin, newDec: String(newDec), isChanged };
  };

  const correctRowCount = rows.filter((row, idx) => {
    const exp = expectedForRow(idx);
    return (
      row.binaryInput.trim() === exp.origBin &&
      row.messageBitInput.trim() === exp.msgBit &&
      row.newBinaryInput.trim() === exp.newBin &&
      row.newDecimalInput.trim() === exp.newDec &&
      row.changedInput === exp.isChanged
    );
  }).length;

  const actualChangedTotal = STAGE4_ORIGINAL_BYTES.filter((_, idx) => expectedForRow(idx).isChanged === 'Evet').length;

  const handleAutoSolve = () => {
    const solved: ManualLsbRow[] = STAGE4_ORIGINAL_BYTES.map((val, idx) => {
      const exp = expectedForRow(idx);
      return {
        byteIndex: idx + 1,
        originalDecimal: val,
        binaryInput: exp.origBin,
        messageBitInput: exp.msgBit,
        newBinaryInput: exp.newBin,
        newDecimalInput: exp.newDec,
        changedInput: exp.isChanged as 'Evet' | 'Hayır',
      };
    });
    onFillSolution(solved);
    setChecked(true);
  };

  // Visual colors for S2 LSB vs MSB comparison (using first 6 bytes as 2 BGR pixels)
  const origBgr1 = STAGE4_ORIGINAL_BYTES.slice(0, 3);
  const origBgr2 = STAGE4_ORIGINAL_BYTES.slice(3, 6);
  const lsbBgr1 = origBgr1.map((v, i) => (v & 0b11111110) | Number(targetBits[i]));
  const lsbBgr2 = origBgr2.map((v, i) => (v & 0b11111110) | Number(targetBits[i + 3]));
  const msbBgr1 = origBgr1.map((v, i) => (v & 0b01111111) | (Number(targetBits[i]) << 7));
  const msbBgr2 = origBgr2.map((v, i) => (v & 0b01111111) | (Number(targetBits[i + 3]) << 7));

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Aşama 4 · Süre: 15 dk · Bireysel Çalışma
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              En Önemsiz Bite Ekleme (EÖB / LSB) Yöntemini Elle Uygulama
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Verilen ilk 8 piksel baytının son bitine <strong className="text-slate-900">{safeChar}</strong> harfinin (ASCII <span className="font-mono font-semibold text-slate-900">{asciiCode}</span>) bitlerini soldan sağa sırayla gizleyin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
              <span>Hedef Harf:</span>
              <select
                value={safeChar}
                onChange={(e) => {
                  onChangeTargetChar(e.target.value);
                  setChecked(false);
                }}
                className="font-mono font-semibold text-slate-900 bg-transparent focus:outline-none"
              >
                <option value="K">K (75 · Föy Görevi)</option>
                <option value="A">A (65 · Ek Deneme)</option>
                <option value="B">B (66 · Ek Deneme)</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => setChecked(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Kontrol Et</span>
            </button>
            <button
              type="button"
              onClick={handleAutoSolve}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Çözümü Göster</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onResetRows();
                setChecked(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Temizle</span>
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="text-slate-700">
            <strong>İpucu:</strong> Basamak değerleri <span className="font-mono">128, 64, 32, 16, 8, 4, 2, 1</span>. Örneğin <span className="font-mono">75 = 64 + 8 + 2 + 1 = 01001011</span>. Sayı tekse son biti <span className="font-mono">1</span>, çiftse <span className="font-mono">0</span>'dır.
          </div>
          {checked && (
            <div className="font-mono tabular-nums font-semibold text-slate-900">
              Doğru Satır: {correctRowCount} / {INITIAL_STAGE4_ROWS.length} · Değişen Bayt: {actualChangedTotal} / 8
            </div>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                <th className="py-3 px-3 w-16">Bayt</th>
                <th className="py-3 px-3 w-28">Onluk Değer</th>
                <th className="py-3 px-3 w-40">İkilik Değer (8 bit)</th>
                <th className="py-3 px-3 w-28">Mesaj Biti</th>
                <th className="py-3 px-3 w-40">Yeni İkilik Değer</th>
                <th className="py-3 px-3 w-32">Yeni Onluk</th>
                <th className="py-3 px-3 w-32">Değişti mi?</th>
                {checked && <th className="py-3 px-3 w-24">Durum</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
              {rows.map((row, idx) => {
                const exp = expectedForRow(idx);
                const binOk = row.binaryInput.trim() === exp.origBin;
                const msgOk = row.messageBitInput.trim() === exp.msgBit;
                const newBinOk = row.newBinaryInput.trim() === exp.newBin;
                const newDecOk = row.newDecimalInput.trim() === exp.newDec;
                const chgOk = row.changedInput === exp.isChanged;
                const rowAllOk = binOk && msgOk && newBinOk && newDecOk && chgOk;

                const cellStyle = (ok: boolean) =>
                  !checked
                    ? 'border-slate-200 bg-slate-50 focus:border-teal-600 focus:bg-white'
                    : ok
                    ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900'
                    : 'border-red-300 bg-red-50/70 text-red-900';

                return (
                  <tr key={row.byteIndex} className="hover:bg-slate-50/40">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{row.byteIndex}</td>
                    <td className="py-2.5 px-3 text-slate-900 font-semibold">{row.originalDecimal}</td>
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        maxLength={8}
                        value={row.binaryInput}
                        onChange={(e) =>
                          onUpdateRow(row.byteIndex, {
                            binaryInput: e.target.value.replace(/[^01]/g, ''),
                          })
                        }
                        placeholder="8 bit (0/1)"
                        className={`w-full rounded-md border px-2.5 py-1.5 text-xs focus:outline-none ${cellStyle(binOk)}`}
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <select
                        value={row.messageBitInput}
                        onChange={(e) =>
                          onUpdateRow(row.byteIndex, { messageBitInput: e.target.value })
                        }
                        className={`w-full rounded-md border px-2 py-1.5 text-xs focus:outline-none ${cellStyle(msgOk)}`}
                      >
                        <option value="">Seç</option>
                        <option value="0">0</option>
                        <option value="1">1</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        maxLength={8}
                        value={row.newBinaryInput}
                        onChange={(e) =>
                          onUpdateRow(row.byteIndex, {
                            newBinaryInput: e.target.value.replace(/[^01]/g, ''),
                          })
                        }
                        placeholder="Yeni 8 bit"
                        className={`w-full rounded-md border px-2.5 py-1.5 text-xs focus:outline-none ${cellStyle(newBinOk)}`}
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        maxLength={3}
                        value={row.newDecimalInput}
                        onChange={(e) =>
                          onUpdateRow(row.byteIndex, {
                            newDecimalInput: e.target.value.replace(/\D/g, ''),
                          })
                        }
                        placeholder="0–255"
                        className={`w-full rounded-md border px-2.5 py-1.5 text-xs focus:outline-none ${cellStyle(newDecOk)}`}
                      />
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <select
                        value={row.changedInput}
                        onChange={(e) =>
                          onUpdateRow(row.byteIndex, {
                            changedInput: e.target.value as '' | 'Evet' | 'Hayır',
                          })
                        }
                        className={`w-full rounded-md border px-2 py-1.5 text-xs focus:outline-none ${cellStyle(chgOk)}`}
                      >
                        <option value="">Seç</option>
                        <option value="Evet">Evet</option>
                        <option value="Hayır">Hayır</option>
                      </select>
                    </td>
                    {checked && (
                      <td className="py-2.5 px-3 font-sans">
                        {rowAllOk ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-4 h-4" /> Doğru
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                            <XCircle className="w-4 h-4" /> Kontrol Et
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Görsel Deney (S2): En Önemsiz Bit (LSB) vs En Önemli Bit (MSB)
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Tablodaki ilk 6 bayt (2 adet RGB/BGR piksel) üzerine <span className="font-mono font-semibold">{safeChar}</span> harfinin ilk 6 bitini en önemsiz bite (±1 fark) ve en önemli bite (±128 fark) yazdığımızdaki renk farkını inceleyin.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg border border-slate-200 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-slate-900">Orijinal Pikseller</div>
            <div className="flex gap-2 h-14">
              <div
                className="flex-1 rounded-md border border-slate-300"
                style={{ backgroundColor: `rgb(${origBgr1[2]}, ${origBgr1[1]}, ${origBgr1[0]})` }}
              />
              <div
                className="flex-1 rounded-md border border-slate-300"
                style={{ backgroundColor: `rgb(${origBgr2[2]}, ${origBgr2[1]}, ${origBgr2[0]})` }}
              />
            </div>
            <div className="font-mono text-xs tabular-nums text-slate-600">
              [{origBgr1.join(', ')}] · [{origBgr2.join(', ')}]
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-teal-800">LSB (En Önemsiz Bit · Fark ≤ 1)</div>
            <div className="flex gap-2 h-14">
              <div
                className="flex-1 rounded-md border border-slate-300"
                style={{ backgroundColor: `rgb(${lsbBgr1[2]}, ${lsbBgr1[1]}, ${lsbBgr1[0]})` }}
              />
              <div
                className="flex-1 rounded-md border border-slate-300"
                style={{ backgroundColor: `rgb(${lsbBgr2[2]}, ${lsbBgr2[1]}, ${lsbBgr2[0]})` }}
              />
            </div>
            <div className="font-mono text-xs tabular-nums text-slate-600">
              [{lsbBgr1.join(', ')}] · [{lsbBgr2.join(', ')}]
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-red-700">MSB (En Önemli Bit · Fark ≤ 128)</div>
            <div className="flex gap-2 h-14">
              <div
                className="flex-1 rounded-md border border-slate-300"
                style={{ backgroundColor: `rgb(${msbBgr1[2]}, ${msbBgr1[1]}, ${msbBgr1[0]})` }}
              />
              <div
                className="flex-1 rounded-md border border-slate-300"
                style={{ backgroundColor: `rgb(${msbBgr2[2]}, ${msbBgr2[1]}, ${msbBgr2[0]})` }}
              />
            </div>
            <div className="font-mono text-xs tabular-nums text-slate-600">
              [{msbBgr1.join(', ')}] · [{msbBgr2.join(', ')}]
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-base font-semibold text-slate-900">Tartışma Soruları (Aşama 4)</h3>
        <DiscussionPrompt
          question={STAGE4_DISCUSSION.s1Question}
          value={s1}
          onChange={onUpdateS1}
          modelAnswer={STAGE4_DISCUSSION.s1ModelAnswer}
        />
        <DiscussionPrompt
          question={STAGE4_DISCUSSION.s2Question}
          value={s2}
          onChange={onUpdateS2}
          modelAnswer={STAGE4_DISCUSSION.s2ModelAnswer}
        />
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNextStage}
          className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
        >
          Aşama 5'e Geç
        </button>
      </div>
    </div>
  );
}
