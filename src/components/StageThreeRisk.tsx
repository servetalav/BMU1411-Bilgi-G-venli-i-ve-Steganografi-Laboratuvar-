import { Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  RISK_ROW_SUGGESTIONS,
  SECURITY_PROPERTIES,
  STAGE3_DISCUSSION,
} from '../data/labContent';
import type { RiskRow } from '../types/lab';
import { DiscussionPrompt } from './DiscussionPrompt';

interface StageThreeRiskProps {
  rows: RiskRow[];
  s1: string;
  s2: string;
  onUpdateRow: (id: string, patch: Partial<RiskRow>) => void;
  onAddRow: () => void;
  onRemoveRow: (id: string) => void;
  onApplySuggestions: () => void;
  onUpdateS1: (val: string) => void;
  onUpdateS2: (val: string) => void;
  onNextStage: () => void;
}

function getRiskLevel(score: number): { label: string; classes: string } {
  if (score >= 6) {
    return {
      label: 'Yüksek',
      classes: 'bg-red-50 text-red-800 border-red-200',
    };
  }
  if (score >= 3) {
    return {
      label: 'Orta',
      classes: 'bg-amber-50 text-amber-800 border-amber-200',
    };
  }
  return {
    label: 'Düşük',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  };
}

export function StageThreeRisk({
  rows,
  s1,
  s2,
  onUpdateRow,
  onAddRow,
  onRemoveRow,
  onApplySuggestions,
  onUpdateS1,
  onUpdateS2,
  onNextStage,
}: StageThreeRiskProps) {
  const highestRiskRow = rows.reduce<RiskRow | null>((best, curr) => {
    if (!curr.asset.trim()) return best;
    const score = curr.likelihood * curr.impact;
    if (!best || score > best.likelihood * best.impact) return curr;
    return best;
  }, null);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Aşama 3 · Süre: 15 dk · İkili Çalışma</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Varlık ve Tehdit Listesi Hazırlama (Risk Tablosu)
            </h2>
            <p className="mt-1 text-sm text-slate-600 max-w-3xl">
              <strong>Örnek sistem:</strong> Fakültemizin web tabanlı öğrenci bilgi sistemi (öğrenci kayıtları, ders notları, devamsızlık bilgisi ve öğretim elemanı hesapları). Sistem fakültedeki bir sunucuda çalışır ve öğrenciler internet üzerinden bağlanır.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onApplySuggestions}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-700" />
              <span>Örnek Satırları Doldur</span>
            </button>
            <button
              type="button"
              onClick={onAddRow}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Varlık Ekle</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-slate-100 items-center">
          <div className="lg:col-span-7 space-y-2 text-xs text-slate-600">
            <div className="font-semibold text-slate-900 text-sm">Risk Puanlama Kuralları</div>
            <p>
              Olasılık ve Etki değerleri <strong>1 (Düşük)</strong>, <strong>2 (Orta)</strong> veya <strong>3 (Yüksek)</strong> olarak seçilir. Puan otomatik olarak <span className="font-mono font-semibold text-slate-900">Risk = Olasılık × Etki</span> şeklinde 1–9 arası hesaplanır.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium">
              <span className="text-emerald-800">1–2: Düşük Risk</span>
              <span className="text-amber-800">3–4: Orta Risk</span>
              <span className="text-red-800">6–9: Yüksek Risk</span>
              {highestRiskRow && (
                <span className="font-mono text-slate-800">
                  En Yüksek: {highestRiskRow.asset} ({highestRiskRow.likelihood * highestRiskRow.impact})
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="text-xs font-medium text-slate-600 mb-1.5">3×3 Risk Matrisi Dağılımı</div>
            <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-xs tabular-nums">
              {[3, 2, 1].map((likelihood) =>
                [1, 2, 3].map((impact) => {
                  const score = likelihood * impact;
                  const level = getRiskLevel(score);
                  const matching = rows.filter(
                    (r) => r.asset.trim() && r.likelihood === likelihood && r.impact === impact
                  );
                  return (
                    <div
                      key={`${likelihood}-${impact}`}
                      className={`rounded-md border px-2 py-1.5 ${level.classes}`}
                      title={`Olasılık ${likelihood} × Etki ${impact} = ${score}`}
                    >
                      <div className="font-semibold">
                        {score} · {level.label}
                      </div>
                      <div className="text-[10px] opacity-80 truncate">
                        {matching.length > 0 ? `${matching.length} varlık` : `O:${likelihood} E:${impact}`}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[980px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                <th className="py-3 px-3 w-44">Varlık</th>
                <th className="py-3 px-3 w-36">Önemli Özellik</th>
                <th className="py-3 px-3 w-48">Tehdit</th>
                <th className="py-3 px-3 w-48">Açıklık</th>
                <th className="py-3 px-3 w-24">Olasılık</th>
                <th className="py-3 px-3 w-24">Etki</th>
                <th className="py-3 px-3 w-28">Risk</th>
                <th className="py-3 px-3">Önlem</th>
                <th className="py-3 px-2 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map((row, idx) => {
                const riskScore = row.likelihood * row.impact;
                const riskMeta = getRiskLevel(riskScore);
                const suggestion = RISK_ROW_SUGGESTIONS[idx - 1];

                return (
                  <tr key={row.id} className="align-top">
                    <td className="p-2.5">
                      <input
                        type="text"
                        value={row.asset}
                        disabled={row.isExample}
                        onChange={(e) => onUpdateRow(row.id, { asset: e.target.value })}
                        placeholder={suggestion ? `Örn. ${suggestion.asset}` : 'Varlık adı...'}
                        className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 disabled:bg-slate-100 disabled:text-slate-700 focus:border-teal-600 focus:bg-white focus:outline-none"
                      />
                    </td>
                    <td className="p-2.5">
                      <select
                        value={row.property}
                        disabled={row.isExample}
                        onChange={(e) => onUpdateRow(row.id, { property: e.target.value })}
                        className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs text-slate-900 disabled:bg-slate-100 focus:border-teal-600 focus:bg-white focus:outline-none"
                      >
                        {SECURITY_PROPERTIES.map((p) => (
                          <option key={p.id} value={p.label}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        value={row.threat}
                        disabled={row.isExample}
                        onChange={(e) => onUpdateRow(row.id, { threat: e.target.value })}
                        placeholder={suggestion ? suggestion.threat : 'Tehdit...'}
                        className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 disabled:bg-slate-100 focus:border-teal-600 focus:bg-white focus:outline-none"
                      />
                    </td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        value={row.vulnerability}
                        disabled={row.isExample}
                        onChange={(e) => onUpdateRow(row.id, { vulnerability: e.target.value })}
                        placeholder={suggestion ? suggestion.vulnerability : 'Açıklık...'}
                        className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 disabled:bg-slate-100 focus:border-teal-600 focus:bg-white focus:outline-none"
                      />
                    </td>
                    <td className="p-2.5">
                      <select
                        value={row.likelihood}
                        disabled={row.isExample}
                        onChange={(e) =>
                          onUpdateRow(row.id, { likelihood: Number(e.target.value) as 1 | 2 | 3 })
                        }
                        className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 font-mono tabular-nums text-xs text-slate-900 disabled:bg-slate-100 focus:border-teal-600 focus:bg-white focus:outline-none"
                      >
                        <option value={1}>1 (Düşük)</option>
                        <option value={2}>2 (Orta)</option>
                        <option value={3}>3 (Yüksek)</option>
                      </select>
                    </td>
                    <td className="p-2.5">
                      <select
                        value={row.impact}
                        disabled={row.isExample}
                        onChange={(e) =>
                          onUpdateRow(row.id, { impact: Number(e.target.value) as 1 | 2 | 3 })
                        }
                        className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 font-mono tabular-nums text-xs text-slate-900 disabled:bg-slate-100 focus:border-teal-600 focus:bg-white focus:outline-none"
                      >
                        <option value={1}>1 (Düşük)</option>
                        <option value={2}>2 (Orta)</option>
                        <option value={3}>3 (Yüksek)</option>
                      </select>
                    </td>
                    <td className="p-2.5">
                      <div
                        className={`rounded-md border px-2 py-1.5 text-xs font-mono font-semibold tabular-nums text-center ${riskMeta.classes}`}
                      >
                        {riskScore} · {riskMeta.label}
                      </div>
                    </td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        value={row.control}
                        disabled={row.isExample}
                        onChange={(e) => onUpdateRow(row.id, { control: e.target.value })}
                        placeholder={suggestion ? suggestion.control : 'Önlem...'}
                        className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 disabled:bg-slate-100 focus:border-teal-600 focus:bg-white focus:outline-none"
                      />
                    </td>
                    <td className="p-2.5 text-center">
                      {!row.isExample && rows.length > 2 && (
                        <button
                          type="button"
                          onClick={() => onRemoveRow(row.id)}
                          aria-label="Satırı sil"
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-base font-semibold text-slate-900">Tartışma Soruları (Aşama 3)</h3>
        <DiscussionPrompt
          question={STAGE3_DISCUSSION.s1Question}
          value={s1}
          onChange={onUpdateS1}
          modelAnswer={STAGE3_DISCUSSION.s1ModelAnswer}
        />
        <DiscussionPrompt
          question={STAGE3_DISCUSSION.s2Question}
          value={s2}
          onChange={onUpdateS2}
          modelAnswer={STAGE3_DISCUSSION.s2ModelAnswer}
        />
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNextStage}
          className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
        >
          Aşama 4'e Geç
        </button>
      </div>
    </div>
  );
}
