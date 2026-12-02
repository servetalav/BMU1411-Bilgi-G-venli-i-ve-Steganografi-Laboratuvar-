import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import {
  EQUIFAX_DISCUSSION,
  EQUIFAX_ROWS,
  EQUIFAX_TIMELINE,
} from '../data/labContent';
import { DiscussionPrompt } from './DiscussionPrompt';

interface StageTwoEquifaxProps {
  responses: Record<string, string>;
  s1: string;
  s2: string;
  onUpdateResponse: (id: string, val: string) => void;
  onUpdateS1: (val: string) => void;
  onUpdateS2: (val: string) => void;
  onNextStage: () => void;
}

export function StageTwoEquifax({
  responses,
  s1,
  s2,
  onUpdateResponse,
  onUpdateS1,
  onUpdateS2,
  onNextStage,
}: StageTwoEquifaxProps) {
  const [showModels, setShowModels] = useState(false);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Aşama 2 · Süre: 20 dk · İkili Çalışma · Kaynak: U.S. GAO-18-559
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Gerçek Bir İhlal Vakasının İncelenmesi: Equifax (2017)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowModels((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100 transition-colors whitespace-nowrap shrink-0"
          >
            {showModels ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showModels ? 'Örnek Çözümü Gizle' : 'Örnek Çözümle Karşılaştır'}</span>
          </button>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 leading-relaxed">
          Equifax, ABD'nin en büyük üç kredi derecelendirme kuruluşundan biridir; milyonlarca kişinin kimlik numarası, doğum tarihi ve adres bilgisini saklar. 7 Mart 2017'de, şirketin müşteri itiraz portalında kullanılan Apache Struts adlı web çatısında uzaktan komut çalıştırmaya izin veren bir açıklık duyuruldu (<span className="font-mono font-medium text-slate-900">CVE-2017-5638</span>) ve aynı gün düzeltme (yama) yayımlandı. Equifax bu yamayı zamanında uygulamadı. Saldırganlar Mayıs 2017 ortasından Temmuz 2017 sonuna kadar bu açıklığı kullanarak sistemlere girdi ve veritabanlarından kişisel veri çıkardı. Saldırı ancak 29 Temmuz 2017'de fark edildi ve yaklaşık <span className="font-semibold text-slate-900">145,5 milyon</span> kişinin kişisel verisi etkilendi.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {EQUIFAX_TIMELINE.map((item, idx) => (
            <div key={item.date} className="rounded-lg border border-slate-200 bg-white p-4 space-y-1.5">
              <div className="text-xs font-mono font-semibold text-teal-700">
                0{idx + 1}. {item.date}
              </div>
              <div className="text-sm font-semibold text-slate-900">{item.title}</div>
              <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Vaka Analiz Tablosu</h3>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {EQUIFAX_ROWS.filter((r) => (responses[r.id] ?? '').trim().length > 0).length} / {EQUIFAX_ROWS.length} yanıtlandı
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {EQUIFAX_ROWS.map((row) => (
            <div key={row.id} className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <label
                htmlFor={`equifax-${row.id}`}
                className="lg:col-span-4 text-sm font-semibold text-slate-900 pt-1"
              >
                {row.question}
              </label>
              <div className="lg:col-span-8 space-y-2.5">
                <textarea
                  id={`equifax-${row.id}`}
                  rows={2}
                  value={responses[row.id] ?? ''}
                  onChange={(e) => onUpdateResponse(row.id, e.target.value)}
                  placeholder={row.placeholder}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
                />
                {showModels && (
                  <div className="rounded-lg border border-teal-200 bg-teal-50/50 px-3.5 py-2.5 text-xs text-slate-800 leading-relaxed">
                    <span className="font-semibold text-teal-900">Örnek Yanıt: </span>
                    {row.modelAnswer}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-base font-semibold text-slate-900">Tartışma Soruları (Aşama 2)</h3>
        <DiscussionPrompt
          question={EQUIFAX_DISCUSSION.s1Question}
          value={s1}
          onChange={onUpdateS1}
          modelAnswer={EQUIFAX_DISCUSSION.s1ModelAnswer}
        />
        <DiscussionPrompt
          question={EQUIFAX_DISCUSSION.s2Question}
          value={s2}
          onChange={onUpdateS2}
          modelAnswer={EQUIFAX_DISCUSSION.s2ModelAnswer}
        />
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNextStage}
          className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
        >
          Aşama 3'e Geç
        </button>
      </div>
    </div>
  );
}
