import { Download, Printer, X } from 'lucide-react';
import {
  EQUIFAX_ROWS,
  SECURITY_PROPERTIES,
  STAGE1_SCENARIOS,
} from '../data/labContent';
import type { LabState } from '../types/lab';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: LabState;
}

function buildMarkdownReport(state: LabState): string {
  const propLabel = (id: string) =>
    SECURITY_PROPERTIES.find((p) => p.id === id)?.label || '-';

  const lines: string[] = [
    '# BMU1411 Kriptoloji ve Bilgi Güvenliği - Hafta 1 Uygulama Föyü Raporu',
    '',
    `- **Öğrenci:** ${state.studentName || '-'}`,
    `- **Numara:** ${state.studentNumber || '-'}`,
    `- **Grup Arkadaşı (Aşama 1-3):** ${state.partnerName || '-'}`,
    '',
    '## Aşama 1 – Hangi Özellik İhlal Edildi?',
    '',
    '| No | Seçilen Özellik | Gerekçe |',
    '| --- | --- | --- |',
    ...STAGE1_SCENARIOS.map((s) => {
      const r = state.stage1Responses[s.id];
      return `| ${s.id} | ${propLabel(r?.selectedProperty || '')} | ${(r?.justification || '-').replace(/\|/g, '/')} |`;
    }),
    '',
    `- **S1:** ${state.stage1S1 || '-'}`,
    `- **S2:** ${state.stage1S2 || '-'}`,
    '',
    '## Aşama 2 – Equifax Veri İhlali (2017)',
    '',
    ...EQUIFAX_ROWS.map((r) => `- **${r.question}** ${state.stage2Responses[r.id] || '-'}`),
    `- **S1:** ${state.stage2S1 || '-'}`,
    `- **S2:** ${state.stage2S2 || '-'}`,
    '',
    '## Aşama 3 – Varlık ve Tehdit Listesi',
    '',
    '| Varlık | Önemli Özellik | Tehdit | Açıklık | Olasılık | Etki | Risk | Önlem |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...state.stage3Rows.map(
      (r) =>
        `| ${r.asset || '-'} | ${r.property} | ${r.threat || '-'} | ${r.vulnerability || '-'} | ${r.likelihood} | ${r.impact} | ${r.likelihood * r.impact} | ${r.control || '-'} |`
    ),
    '',
    `- **S1:** ${state.stage3S1 || '-'}`,
    `- **S2:** ${state.stage3S2 || '-'}`,
    '',
    `## Aşama 4 – EÖB Elle Uygulama (Hedef Harf: ${state.stage4TargetChar})`,
    '',
    '| Bayt | Onluk | İkilik | Mesaj Biti | Yeni İkilik | Yeni Onluk | Değişti mi? |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...state.stage4Rows.map(
      (r) =>
        `| ${r.byteIndex} | ${r.originalDecimal} | ${r.binaryInput || '-'} | ${r.messageBitInput || '-'} | ${r.newBinaryInput || '-'} | ${r.newDecimalInput || '-'} | ${r.changedInput || '-'} |`
    ),
    '',
    `- **S1:** ${state.stage4S1 || '-'}`,
    `- **S2:** ${state.stage4S2 || '-'}`,
    '',
    '## Aşama 5 – BMP Steganografi Ölçümleri',
    '',
    '| Ölçüm | "BEU-2026" | Kendi Adınız (' + (state.stage5Measurements.customName || '-') + ') |',
    '| --- | --- | --- |',
    `| Gizlenen bit sayısı | ${state.stage5Measurements.beuBitCount || '-'} | ${state.stage5Measurements.customBitCount || '-'} |`,
    `| Değişen bayt sayısı | ${state.stage5Measurements.beuChangedBytes || '-'} | ${state.stage5Measurements.customChangedBytes || '-'} |`,
    `| En büyük değer farkı | ${state.stage5Measurements.beuMaxDiff || '-'} | ${state.stage5Measurements.customMaxDiff || '-'} |`,
    `| Gözle fark görülüyor mu? | ${state.stage5Measurements.beuVisualDiff || '-'} | ${state.stage5Measurements.customVisualDiff || '-'} |`,
    `| coz.py çıktısı | ${state.stage5Measurements.beuDecoded || '-'} | ${state.stage5Measurements.customDecoded || '-'} |`,
    '',
    `- **S1:** ${state.stage5S1 || '-'}`,
    `- **S2:** ${state.stage5S2 || '-'}`,
    `- **S3:** ${state.stage5S3 || '-'}`,
  ];

  return lines.join('\n');
}

export function ReportModal({ isOpen, onClose, state }: ReportModalProps) {
  if (!isOpen) return null;

  const propLabel = (id: string) =>
    SECURITY_PROPERTIES.find((p) => p.id === id)?.label || '-';

  const handleDownloadMarkdown = () => {
    const md = buildMarkdownReport(state);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BMU1411_Hafta1_Rapor_${state.studentNumber || 'ogrenci'}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden my-8">
        <div className="no-print flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Uygulama Föyü Çalışma Raporu
            </h2>
            <p className="text-xs text-slate-500">
              Tüm aşamalardaki yanıtlarınız tek belgede derlenmiştir.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Markdown İndir</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Yazdır / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-200/70"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-sm text-slate-800">
          <div className="border-b border-slate-200 pb-4 flex flex-wrap justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                BMU1411 Kriptoloji ve Bilgi Güvenliği · Hafta 1 Raporu
              </h3>
              <p className="text-xs text-slate-500">
                Bilgi Güvenliğinin Temelleri ve Bilgiyi Gizleme
              </p>
            </div>
            <div className="text-xs space-y-0.5 text-right">
              <div>
                <strong>Öğrenci:</strong> {state.studentName || 'Belirtilmedi'} (
                {state.studentNumber || '-'})
              </div>
              <div>
                <strong>Grup Arkadaşı:</strong> {state.partnerName || '-'}
              </div>
            </div>
          </div>

          <section className="space-y-2">
            <h4 className="font-semibold text-slate-900">Aşama 1 · Güvenlik Özellikleri</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="py-2 px-2.5">No</th>
                    <th className="py-2 px-2.5">Özellik</th>
                    <th className="py-2 px-2.5">Gerekçe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {STAGE1_SCENARIOS.map((s) => {
                    const r = state.stage1Responses[s.id];
                    return (
                      <tr key={s.id}>
                        <td className="py-1.5 px-2.5 font-mono">{s.id}</td>
                        <td className="py-1.5 px-2.5 font-medium">
                          {propLabel(r?.selectedProperty || '')}
                        </td>
                        <td className="py-1.5 px-2.5 text-slate-600">
                          {r?.justification || '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-600">
              <strong>S1:</strong> {state.stage1S1 || '-'} · <strong>S2:</strong>{' '}
              {state.stage1S2 || '-'}
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="font-semibold text-slate-900">Aşama 2 · Equifax Vakası (2017)</h4>
            <div className="grid grid-cols-1 gap-1.5 text-xs">
              {EQUIFAX_ROWS.map((r) => (
                <div key={r.id}>
                  <strong className="text-slate-900">{r.question}:</strong>{' '}
                  <span className="text-slate-700">{state.stage2Responses[r.id] || '-'}</span>
                </div>
              ))}
              <div>
                <strong>S1:</strong> {state.stage2S1 || '-'}
              </div>
              <div>
                <strong>S2:</strong> {state.stage2S2 || '-'}
              </div>
            </div>
          </section>

          <section className="space-y-2">
            <h4 className="font-semibold text-slate-900">Aşama 3 · Risk Tablosu</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="py-2 px-2">Varlık</th>
                    <th className="py-2 px-2">Özellik</th>
                    <th className="py-2 px-2">Tehdit</th>
                    <th className="py-2 px-2">Açıklık</th>
                    <th className="py-2 px-2">Risk</th>
                    <th className="py-2 px-2">Önlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.stage3Rows.map((r) => (
                    <tr key={r.id}>
                      <td className="py-1.5 px-2 font-medium">{r.asset || '-'}</td>
                      <td className="py-1.5 px-2">{r.property}</td>
                      <td className="py-1.5 px-2">{r.threat || '-'}</td>
                      <td className="py-1.5 px-2">{r.vulnerability || '-'}</td>
                      <td className="py-1.5 px-2 font-mono">{r.likelihood * r.impact}</td>
                      <td className="py-1.5 px-2">{r.control || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-2">
            <h4 className="font-semibold text-slate-900">
              Aşama 4 · EÖB Elle Uygulama (Hedef Harf: {state.stage4TargetChar})
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-sans">
                    <th className="py-1.5 px-2">Bayt</th>
                    <th className="py-1.5 px-2">Onluk</th>
                    <th className="py-1.5 px-2">İkilik</th>
                    <th className="py-1.5 px-2">Mesaj Biti</th>
                    <th className="py-1.5 px-2">Yeni İkilik</th>
                    <th className="py-1.5 px-2">Yeni Onluk</th>
                    <th className="py-1.5 px-2">Değişti mi?</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.stage4Rows.map((r) => (
                    <tr key={r.byteIndex}>
                      <td className="py-1 px-2">{r.byteIndex}</td>
                      <td className="py-1 px-2">{r.originalDecimal}</td>
                      <td className="py-1 px-2">{r.binaryInput || '-'}</td>
                      <td className="py-1 px-2">{r.messageBitInput || '-'}</td>
                      <td className="py-1 px-2">{r.newBinaryInput || '-'}</td>
                      <td className="py-1 px-2">{r.newDecimalInput || '-'}</td>
                      <td className="py-1 px-2 font-sans">{r.changedInput || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-600">
              <strong>S1:</strong> {state.stage4S1 || '-'} · <strong>S2:</strong>{' '}
              {state.stage4S2 || '-'}
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="font-semibold text-slate-900">
              Aşama 5 · BMP Steganografi Ölçümleri
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="py-1.5 px-2">Ölçüm</th>
                    <th className="py-1.5 px-2">"BEU-2026"</th>
                    <th className="py-1.5 px-2">
                      Kendi Adınız ({state.stage5Measurements.customName || '-'})
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-1.5 px-2 font-medium">Gizlenen bit sayısı</td>
                    <td className="py-1.5 px-2 font-mono">{state.stage5Measurements.beuBitCount || '-'}</td>
                    <td className="py-1.5 px-2 font-mono">{state.stage5Measurements.customBitCount || '-'}</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2 font-medium">Değişen bayt sayısı</td>
                    <td className="py-1.5 px-2 font-mono">{state.stage5Measurements.beuChangedBytes || '-'}</td>
                    <td className="py-1.5 px-2 font-mono">{state.stage5Measurements.customChangedBytes || '-'}</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2 font-medium">En büyük değer farkı</td>
                    <td className="py-1.5 px-2 font-mono">{state.stage5Measurements.beuMaxDiff || '-'}</td>
                    <td className="py-1.5 px-2 font-mono">{state.stage5Measurements.customMaxDiff || '-'}</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2 font-medium">Gözle fark görülüyor mu?</td>
                    <td className="py-1.5 px-2">{state.stage5Measurements.beuVisualDiff || '-'}</td>
                    <td className="py-1.5 px-2">{state.stage5Measurements.customVisualDiff || '-'}</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2 font-medium">coz.py çıktısı</td>
                    <td className="py-1.5 px-2 font-mono">{state.stage5Measurements.beuDecoded || '-'}</td>
                    <td className="py-1.5 px-2 font-mono">{state.stage5Measurements.customDecoded || '-'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="space-y-1 text-xs text-slate-600">
              <div><strong>S1:</strong> {state.stage5S1 || '-'}</div>
              <div><strong>S2:</strong> {state.stage5S2 || '-'}</div>
              <div><strong>S3:</strong> {state.stage5S3 || '-'}</div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
