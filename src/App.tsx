import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  DEFAULT_LAB_STATE,
  EQUIFAX_ROWS,
  RISK_ROW_SUGGESTIONS,
  STAGE1_SCENARIOS,
} from './data/labContent';
import type { LabState, ManualLsbRow, RiskRow, ScenarioResponse, StageKey } from './types/lab';
import { StageZeroConcepts } from './components/StageZeroConcepts';
import { StageOneScenarios } from './components/StageOneScenarios';
import { StageTwoEquifax } from './components/StageTwoEquifax';
import { StageThreeRisk } from './components/StageThreeRisk';
import { StageFourManualLsb } from './components/StageFourManualLsb';
import { StageFiveStegoLab } from './components/StageFiveStegoLab';
import { ReportModal } from './components/ReportModal';

const STORAGE_KEY = 'bmu1411_h1_lab_state_v1';

const STAGES: { key: StageKey; shortLabel: string; title: string; duration: string }[] = [
  { key: 'stage0', shortLabel: 'Ön Bilgi', title: 'Ön Bilgi & Aşama 0', duration: '5 dk' },
  { key: 'stage1', shortLabel: 'Aşama 1', title: '1. Güvenlik Özellikleri', duration: '15 dk' },
  { key: 'stage2', shortLabel: 'Aşama 2', title: '2. Equifax Vakası', duration: '20 dk' },
  { key: 'stage3', shortLabel: 'Aşama 3', title: '3. Risk Tablosu', duration: '15 dk' },
  { key: 'stage4', shortLabel: 'Aşama 4', title: '4. Elle EÖB / LSB', duration: '15 dk' },
  { key: 'stage5', shortLabel: 'Aşama 5', title: '5. BMP Steganografi', duration: '20 dk' },
];

function loadInitialState(): LabState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LAB_STATE;
    const parsed = JSON.parse(raw) as Partial<LabState>;
    return {
      ...DEFAULT_LAB_STATE,
      ...parsed,
      stage1Responses: {
        ...DEFAULT_LAB_STATE.stage1Responses,
        ...(parsed.stage1Responses ?? {}),
      },
      stage2Responses: {
        ...DEFAULT_LAB_STATE.stage2Responses,
        ...(parsed.stage2Responses ?? {}),
      },
      stage5Measurements: {
        ...DEFAULT_LAB_STATE.stage5Measurements,
        ...(parsed.stage5Measurements ?? {}),
      },
    };
  } catch {
    return DEFAULT_LAB_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<LabState>(loadInitialState);
  const [activeStage, setActiveStage] = useState<StageKey>('stage0');
  const [reportOpen, setReportOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const stageProgress = useMemo(() => {
    const s0 = state.stage0Checks.filter(Boolean).length === state.stage0Checks.length;
    const s1 = STAGE1_SCENARIOS.every((sc) => Boolean(state.stage1Responses[sc.id]?.selectedProperty));
    const s2 = EQUIFAX_ROWS.every((r) => (state.stage2Responses[r.id] ?? '').trim().length > 0);
    const s3 = state.stage3Rows.filter((r) => r.asset.trim().length > 0).length >= 4;
    const s4 = state.stage4Rows.every((r) => r.newDecimalInput.trim().length > 0);
    const s5 =
      state.stage5Measurements.beuDecoded.trim().length > 0 ||
      state.stage5Measurements.customDecoded.trim().length > 0;
    return { stage0: s0, stage1: s1, stage2: s2, stage3: s3, stage4: s4, stage5: s5 };
  }, [state]);

  const switchStage = (stage: StageKey) => {
    setActiveStage(stage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetAll = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    setState(DEFAULT_LAB_STATE);
    setConfirmReset(false);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-zone Top Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => switchStage('stage0')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            BMU1411 Laboratuvarı
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => switchStage('stage0')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                activeStage === 'stage0' ? 'text-teal-700 font-semibold' : ''
              }`}
            >
              Ön Bilgi
            </button>
            <button
              type="button"
              onClick={() => switchStage('stage1')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                activeStage === 'stage1' ? 'text-teal-700 font-semibold' : ''
              }`}
            >
              Senaryolar
            </button>
            <button
              type="button"
              onClick={() => switchStage('stage2')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                activeStage === 'stage2' ? 'text-teal-700 font-semibold' : ''
              }`}
            >
              Equifax
            </button>
            <button
              type="button"
              onClick={() => switchStage('stage3')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                activeStage === 'stage3' ? 'text-teal-700 font-semibold' : ''
              }`}
            >
              Risk Matrisi
            </button>
            <button
              type="button"
              onClick={() => switchStage('stage5')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                activeStage === 'stage4' || activeStage === 'stage5'
                  ? 'text-teal-700 font-semibold'
                  : ''
              }`}
            >
              Steganografi
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              Föy Raporu
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Stage Stepper Bar */}
      <div className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {STAGES.map((stage) => {
              const isActive = activeStage === stage.key;
              const isDone = stageProgress[stage.key];
              return (
                <button
                  key={stage.key}
                  type="button"
                  onClick={() => switchStage(stage.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                    isActive
                      ? 'border-teal-700 bg-teal-50 text-teal-900 font-semibold'
                      : isDone
                      ? 'border-emerald-200 bg-emerald-50/50 text-emerald-800 hover:bg-emerald-50'
                      : 'border-transparent bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                  }`}
                >
                  {stage.title}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleResetAll}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              confirmReset
                ? 'bg-red-600 text-white'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{confirmReset ? 'Emin misiniz? Tekrar Tıklayın' : 'Yanıtları Sıfırla'}</span>
          </button>
        </div>
      </div>

      {/* Main Content Workspace */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-8">
        {activeStage === 'stage0' && (
          <StageZeroConcepts
            checks={state.stage0Checks}
            onToggleCheck={(idx) =>
              setState((prev) => ({
                ...prev,
                stage0Checks: prev.stage0Checks.map((v, i) => (i === idx ? !v : v)),
              }))
            }
            studentName={state.studentName}
            studentNumber={state.studentNumber}
            partnerName={state.partnerName}
            onUpdateIdentity={(field, value) =>
              setState((prev) => ({ ...prev, [field]: value }))
            }
            onNextStage={() => switchStage('stage1')}
          />
        )}

        {activeStage === 'stage1' && (
          <StageOneScenarios
            responses={state.stage1Responses}
            s1={state.stage1S1}
            s2={state.stage1S2}
            onUpdateResponse={(id: number, patch: Partial<ScenarioResponse>) =>
              setState((prev) => ({
                ...prev,
                stage1Responses: {
                  ...prev.stage1Responses,
                  [id]: { ...prev.stage1Responses[id], ...patch },
                },
              }))
            }
            onCheckAll={() =>
              setState((prev) => ({
                ...prev,
                stage1Responses: Object.fromEntries(
                  Object.entries(prev.stage1Responses).map(([k, v]) => [
                    k,
                    { ...v, checked: true },
                  ])
                ),
              }))
            }
            onUpdateS1={(val) => setState((prev) => ({ ...prev, stage1S1: val }))}
            onUpdateS2={(val) => setState((prev) => ({ ...prev, stage1S2: val }))}
            onNextStage={() => switchStage('stage2')}
          />
        )}

        {activeStage === 'stage2' && (
          <StageTwoEquifax
            responses={state.stage2Responses}
            s1={state.stage2S1}
            s2={state.stage2S2}
            onUpdateResponse={(id, val) =>
              setState((prev) => ({
                ...prev,
                stage2Responses: { ...prev.stage2Responses, [id]: val },
              }))
            }
            onUpdateS1={(val) => setState((prev) => ({ ...prev, stage2S1: val }))}
            onUpdateS2={(val) => setState((prev) => ({ ...prev, stage2S2: val }))}
            onNextStage={() => switchStage('stage3')}
          />
        )}

        {activeStage === 'stage3' && (
          <StageThreeRisk
            rows={state.stage3Rows}
            s1={state.stage3S1}
            s2={state.stage3S2}
            onUpdateRow={(id: string, patch: Partial<RiskRow>) =>
              setState((prev) => ({
                ...prev,
                stage3Rows: prev.stage3Rows.map((r) =>
                  r.id === id ? { ...r, ...patch } : r
                ),
              }))
            }
            onAddRow={() =>
              setState((prev) => ({
                ...prev,
                stage3Rows: [
                  ...prev.stage3Rows,
                  {
                    id: `row-${Date.now()}`,
                    asset: '',
                    property: 'Gizlilik',
                    threat: '',
                    vulnerability: '',
                    likelihood: 2,
                    impact: 2,
                    control: '',
                  },
                ],
              }))
            }
            onRemoveRow={(id) =>
              setState((prev) => ({
                ...prev,
                stage3Rows: prev.stage3Rows.filter((r) => r.id !== id),
              }))
            }
            onApplySuggestions={() =>
              setState((prev) => ({
                ...prev,
                stage3Rows: [
                  prev.stage3Rows[0],
                  ...RISK_ROW_SUGGESTIONS.slice(0, 3).map((sug, i) => ({
                    ...sug,
                    id: `row-${i + 2}`,
                  })),
                ],
              }))
            }
            onUpdateS1={(val) => setState((prev) => ({ ...prev, stage3S1: val }))}
            onUpdateS2={(val) => setState((prev) => ({ ...prev, stage3S2: val }))}
            onNextStage={() => switchStage('stage4')}
          />
        )}

        {activeStage === 'stage4' && (
          <StageFourManualLsb
            targetChar={state.stage4TargetChar}
            rows={state.stage4Rows}
            s1={state.stage4S1}
            s2={state.stage4S2}
            onChangeTargetChar={(char) =>
              setState((prev) => ({ ...prev, stage4TargetChar: char }))
            }
            onUpdateRow={(byteIndex: number, patch: Partial<ManualLsbRow>) =>
              setState((prev) => ({
                ...prev,
                stage4Rows: prev.stage4Rows.map((r) =>
                  r.byteIndex === byteIndex ? { ...r, ...patch } : r
                ),
              }))
            }
            onFillSolution={(solvedRows) =>
              setState((prev) => ({ ...prev, stage4Rows: solvedRows }))
            }
            onResetRows={() =>
              setState((prev) => ({
                ...prev,
                stage4Rows: DEFAULT_LAB_STATE.stage4Rows,
              }))
            }
            onUpdateS1={(val) => setState((prev) => ({ ...prev, stage4S1: val }))}
            onUpdateS2={(val) => setState((prev) => ({ ...prev, stage4S2: val }))}
            onNextStage={() => switchStage('stage5')}
          />
        )}

        {activeStage === 'stage5' && (
          <StageFiveStegoLab
            measurements={state.stage5Measurements}
            s1={state.stage5S1}
            s2={state.stage5S2}
            s3={state.stage5S3}
            onUpdateMeasurements={(patch) =>
              setState((prev) => ({
                ...prev,
                stage5Measurements: { ...prev.stage5Measurements, ...patch },
              }))
            }
            onUpdateS1={(val) => setState((prev) => ({ ...prev, stage5S1: val }))}
            onUpdateS2={(val) => setState((prev) => ({ ...prev, stage5S2: val }))}
            onUpdateS3={(val) => setState((prev) => ({ ...prev, stage5S3: val }))}
            onOpenReport={() => setReportOpen(true)}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            BMU1411 Kriptoloji ve Bilgi Güvenliği · Hafta 1 Uygulama Föyü
          </span>
          <span>
            Kaynaklar: H1 Ders Notu · NIST SP 800-30 · ISO/IEC 27005 · U.S. GAO-18-559
          </span>
        </div>
      </footer>

      <ReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        state={state}
      />
    </div>
  );
}
