import { CheckCircle2, XCircle, Eye } from 'lucide-react';
import {
  SECURITY_PROPERTIES,
  STAGE1_DISCUSSION,
  STAGE1_SCENARIOS,
} from '../data/labContent';
import type { ScenarioResponse, SecurityPropertyId } from '../types/lab';
import { DiscussionPrompt } from './DiscussionPrompt';

interface StageOneScenariosProps {
  responses: Record<number, ScenarioResponse>;
  s1: string;
  s2: string;
  onUpdateResponse: (id: number, patch: Partial<ScenarioResponse>) => void;
  onCheckAll: () => void;
  onUpdateS1: (val: string) => void;
  onUpdateS2: (val: string) => void;
  onNextStage: () => void;
}

export function StageOneScenarios({
  responses,
  s1,
  s2,
  onUpdateResponse,
  onCheckAll,
  onUpdateS1,
  onUpdateS2,
  onNextStage,
}: StageOneScenariosProps) {
  const checkedCount = STAGE1_SCENARIOS.filter((s) => responses[s.id]?.checked).length;
  const correctCount = STAGE1_SCENARIOS.filter(
    (s) => responses[s.id]?.checked && responses[s.id]?.selectedProperty === s.correctProperty
  ).length;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Aşama 1 · Süre: 15 dk · İkili Çalışma</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Hangi Özellik İhlal Edildi?
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Her senaryo için en doğrudan ihlal edilen güvenlik özelliğini seçin ve tek cümleyle gerekçelendirin.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {checkedCount > 0 && (
              <span className="text-xs font-mono tabular-nums text-slate-700">
                Doğru: {correctCount} / {STAGE1_SCENARIOS.length}
              </span>
            )}
            <button
              type="button"
              onClick={onCheckAll}
              className="rounded-lg border border-teal-700 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100 transition-colors whitespace-nowrap"
            >
              Tümünü Değerlendir
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          {SECURITY_PROPERTIES.map((prop) => (
            <div key={prop.id} className="rounded-lg bg-slate-50 px-3 py-2">
              <div className="text-xs font-semibold text-slate-900">{prop.label}</div>
              <div className="mt-0.5 text-xs text-slate-600 leading-snug">{prop.shortDesc}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        {STAGE1_SCENARIOS.map((scenario) => {
          const resp = responses[scenario.id] ?? {
            selectedProperty: '',
            justification: '',
            checked: false,
          };
          const isCorrect = resp.selectedProperty === scenario.correctProperty;
          const correctLabel =
            SECURITY_PROPERTIES.find((p) => p.id === scenario.correctProperty)?.label ?? '';

          return (
            <div
              key={scenario.id}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
            >
              <div className="flex flex-col lg:flex-row lg:items-start gap-5">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2.5 text-xs font-mono text-slate-500">
                    <span className="font-semibold text-slate-900">Senaryo {scenario.id}</span>
                    {resp.checked && (
                      <>
                        <span aria-hidden="true">·</span>
                        {isCorrect ? (
                          <span className="inline-flex items-center gap-1 font-sans font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Doğru eşleştirme
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-sans font-semibold text-red-700">
                            <XCircle className="w-3.5 h-3.5" />
                            Beklenen: {correctLabel}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                  <p className="text-sm font-medium text-slate-900 leading-relaxed">
                    {scenario.text}
                  </p>
                </div>

                <div className="lg:w-72 shrink-0 space-y-1.5">
                  <label
                    htmlFor={`scenario-prop-${scenario.id}`}
                    className="block text-xs font-medium text-slate-600"
                  >
                    İhlal Edilen Özellik
                  </label>
                  <select
                    id={`scenario-prop-${scenario.id}`}
                    value={resp.selectedProperty}
                    onChange={(e) =>
                      onUpdateResponse(scenario.id, {
                        selectedProperty: e.target.value as SecurityPropertyId | '',
                        checked: false,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                  >
                    <option value="">Özellik seçin...</option>
                    {SECURITY_PROPERTIES.map((prop) => (
                      <option key={prop.id} value={prop.id}>
                        {prop.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                <div className="flex-1 space-y-1.5">
                  <label
                    htmlFor={`scenario-just-${scenario.id}`}
                    className="block text-xs font-medium text-slate-600"
                  >
                    Gerekçeniz (tek cümle)
                  </label>
                  <input
                    id={`scenario-just-${scenario.id}`}
                    type="text"
                    value={resp.justification}
                    onChange={(e) =>
                      onUpdateResponse(scenario.id, { justification: e.target.value })
                    }
                    placeholder="Neden bu özelliğin ihlal edildiğini açıklayın..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateResponse(scenario.id, { checked: !resp.checked })}
                  disabled={!resp.selectedProperty}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{resp.checked ? 'Sonucu Gizle' : 'Kontrol Et'}</span>
                </button>
              </div>

              {resp.checked && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">Örnek Gerekçe ({correctLabel}): </span>
                  {scenario.sampleJustification}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section className="space-y-4 pt-2">
        <h3 className="text-base font-semibold text-slate-900">Tartışma Soruları (Aşama 1)</h3>
        <DiscussionPrompt
          question={STAGE1_DISCUSSION.s1Question}
          value={s1}
          onChange={onUpdateS1}
          modelAnswer={STAGE1_DISCUSSION.s1ModelAnswer}
        />
        <DiscussionPrompt
          question={STAGE1_DISCUSSION.s2Question}
          value={s2}
          onChange={onUpdateS2}
          modelAnswer={STAGE1_DISCUSSION.s2ModelAnswer}
        />
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNextStage}
          className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
        >
          Aşama 2'ye Geç
        </button>
      </div>
    </div>
  );
}
