import { useState } from 'react';
import { CheckCircle2, Circle, RotateCcw } from 'lucide-react';
import { CONCEPT_ROWS } from '../data/labContent';
import { toBinary8 } from '../utils/bmpStego';

interface StageZeroConceptsProps {
  checks: boolean[];
  onToggleCheck: (index: number) => void;
  studentName: string;
  studentNumber: string;
  partnerName: string;
  onUpdateIdentity: (field: 'studentName' | 'studentNumber' | 'partnerName', value: string) => void;
  onNextStage: () => void;
}

const STAGE0_TASKS = [
  {
    title: 'Çalışma klasörünü oluşturun',
    detail: 'Masaüstünde lab1 adında bir klasör açın ve tüm dosyaları buraya kaydedin.',
    cmd: 'mkdir lab1 && cd lab1',
  },
  {
    title: 'Terminali lab1 klasöründe başlatın',
    detail: 'Windows PowerShell / cmd veya macOS/Linux terminalinde klasöre geçin.',
    cmd: 'cd Desktop\\lab1',
  },
  {
    title: 'Python 3.8+ sürümünü doğrulayın',
    detail: 'Sisteminizde Python yorumlayıcısının PATH içinde erişilebilir olduğundan emin olun.',
    cmd: 'python --version   # veya python3 --version / py --version',
  },
];

export function StageZeroConcepts({
  checks,
  onToggleCheck,
  studentName,
  studentNumber,
  partnerName,
  onUpdateIdentity,
  onNextStage,
}: StageZeroConceptsProps) {
  const [byteValue, setByteValue] = useState<number>(150);
  const [asciiChar, setAsciiChar] = useState<string>('K');
  const [showOverview, setShowOverview] = useState<boolean>(false);

  const bitArray = toBinary8(byteValue).split('').map(Number);
  const bitWeights = [128, 64, 32, 16, 8, 4, 2, 1];

  const toggleBit = (bitPositionFromLeft: number) => {
    const shift = 7 - bitPositionFromLeft;
    setByteValue((prev) => prev ^ (1 << shift));
  };

  const asciiCode = asciiChar.length > 0 ? asciiChar.charCodeAt(0) : 75;
  const isAsciiValid = asciiCode <= 127;

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              BMU1411 Kriptoloji ve Bilgi Güvenliği · Hafta 1 · Süre: 2 Ders Saati (90 dk)
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Bilgi Güvenliğinin Temelleri ve Bilgiyi Gizleme
            </h2>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs text-slate-500">
              Aşama 1–3: İkili Grup · Aşama 4–5: Bireysel
            </span>
            <button
              type="button"
              onClick={() => setShowOverview((prev) => !prev)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              {showOverview ? 'Föy Künyesini Gizle' : 'Amaç ve Kapsam'}
            </button>
          </div>
        </div>

        {showOverview && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-700 leading-relaxed">
            <div className="space-y-1.5">
              <div className="font-semibold text-slate-900">Amaç ve Öğrenme Çıktısı (ÖÇ1)</div>
              <p>
                Bilgi güvenliği özelliklerini gerçek olaylar üzerinde tanımak, bir sistemi korumaya nereden başlanacağını görmek ve en önemsiz bite ekleme (EÖB / LSB) yöntemini hem elle hem de Python ile resim üzerinde uygulamak.
              </p>
              <p className="text-slate-500">
                İlgili ders notu: H1 – Bilgi Güvenliğinin Temelleri (slayt 2–47).
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="font-semibold text-slate-900">Kapsam Dışı ve Hedef Kazanımlar</div>
              <p>
                Şifreleme algoritmaları (2. haftadan itibaren), steganaliz araçları ve damgalama bu föyde yer almaz. Uygulama sonunda ihlalleri gerekçelendirebilir, risk tablosu hazırlayabilir ve EÖB ile mesaj gizleyip okuyabilirsiniz.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-700">Öğrenci Adı Soyadı</span>
            <input
              type="text"
              value={studentName}
              onChange={(e) => onUpdateIdentity('studentName', e.target.value)}
              placeholder="Örn. Ayşe Yılmaz"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-700">Öğrenci Numarası</span>
            <input
              type="text"
              value={studentNumber}
              onChange={(e) => onUpdateIdentity('studentNumber', e.target.value)}
              placeholder="Örn. 20261411001"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono tabular-nums text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-700">Grup Arkadaşı (Aşama 1–3)</span>
            <input
              type="text"
              value={partnerName}
              onChange={(e) => onUpdateIdentity('partnerName', e.target.value)}
              placeholder="İsteğe bağlı"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Temel Kavramlar: Varlık, Tehdit, Açıklık, Saldırı ve Risk
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Föyde kullanılan risk formülü: <span className="font-mono font-semibold text-slate-900">Risk = Olasılık × Etki</span> (1–3 arası puanlama; 1–2 Düşük, 3–4 Orta, 6–9 Yüksek).
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <th className="py-2.5 px-3 font-semibold">Kavram</th>
                <th className="py-2.5 px-3 font-semibold">Tanım</th>
                <th className="py-2.5 px-3 font-semibold">Ev Örneği</th>
                <th className="py-2.5 px-3 font-semibold">Bilişim Örneği</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {CONCEPT_ROWS.map((row) => (
                <tr key={row.concept} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-3 font-medium text-slate-900 align-top whitespace-nowrap">
                    {row.concept}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 align-top">{row.definition}</td>
                  <td className="py-2.5 px-3 text-slate-600 align-top">{row.homeExample}</td>
                  <td className="py-2.5 px-3 text-slate-700 align-top">{row.itExample}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                İnteraktif 8-Bit Bayt ve En Önemsiz Bit (EÖB / LSB) Simülatörü
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Herhangi bir bite tıklayarak 0 ve 1 arasında değiştirin; en sağdaki bitin (1) ile en soldaki bitin (128) renk değerine etkisini karşılaştırın.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setByteValue(150)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>150'ye Sıfırla</span>
            </button>
          </div>

          <div className="grid grid-cols-8 gap-2 pt-2">
            {bitArray.map((bit, idx) => {
              const isMsb = idx === 0;
              const isLsb = idx === 7;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleBit(idx)}
                  className={`flex flex-col items-center justify-center rounded-lg border py-2.5 px-1 transition-colors ${
                    bit === 1
                      ? 'border-teal-600 bg-teal-50 text-teal-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-[11px] font-mono tabular-nums text-slate-500">
                    {bitWeights[idx]}
                  </span>
                  <span className="mt-1 text-xl font-mono font-semibold tabular-nums">
                    {bit}
                  </span>
                  <span className="mt-1 text-[10px] font-medium text-slate-500">
                    {isMsb ? 'MSB' : isLsb ? 'LSB' : `b${7 - idx}`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-xs text-slate-500">İkilik Değer</div>
                <div className="font-mono text-base font-semibold tabular-nums text-slate-900">
                  {toBinary8(byteValue)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Onluk Değer (0–255)</div>
                <div className="font-mono text-base font-semibold tabular-nums text-slate-900">
                  {byteValue} ({byteValue % 2 === 1 ? 'Tek · LSB=1' : 'Çift · LSB=0'})
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs text-slate-500">Yeşil Kanal Önizleme</div>
                <div className="text-xs font-mono tabular-nums text-slate-700">
                  RGB(40, {byteValue}, 90)
                </div>
              </div>
              <div
                className="w-12 h-10 rounded-lg border border-slate-300 shrink-0"
                style={{ backgroundColor: `rgb(40, ${byteValue}, 90)` }}
                aria-label={`Renk değeri ${byteValue}`}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">
            24-Bit BMP Yapısı ve ASCII Dönüştürücü
          </h3>
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-600">BMP Dosya Düzeni</div>
            <div className="flex rounded-lg overflow-hidden border border-slate-200 text-xs font-mono">
              <div className="bg-amber-50 border-r border-slate-200 px-3 py-2.5 text-amber-900 shrink-0">
                <div className="font-semibold">54 Bayt Başlık</div>
                <div className="text-[11px] text-amber-700">Boyut, W×H (Dokunulmaz)</div>
              </div>
              <div className="bg-teal-50/70 px-3 py-2.5 text-teal-900 flex-1">
                <div className="font-semibold">Piksel Verisi (B, G, R)</div>
                <div className="text-[11px] text-teal-700">Mesaj bitleri buraya yazılır</div>
              </div>
            </div>
          </div>

          <div className="pt-2 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ascii-probe" className="text-xs font-medium text-slate-700">
                Tek Karakter ASCII Testi (Örn. K, B, A)
              </label>
              <input
                id="ascii-probe"
                type="text"
                maxLength={1}
                value={asciiChar}
                onChange={(e) => setAsciiChar(e.target.value)}
                className="w-14 text-center rounded-lg border border-slate-200 bg-slate-50 py-1.5 font-mono text-base font-semibold text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>

            {asciiChar.length > 0 ? (
              isAsciiValid ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between font-mono text-sm tabular-nums">
                  <span className="text-slate-700">
                    '{asciiChar}' = Onluk <strong className="text-slate-900">{asciiCode}</strong>
                  </span>
                  <span className="text-teal-800 font-semibold">{toBinary8(asciiCode)}</span>
                </div>
              ) : (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                  UnicodeEncodeError: '{asciiChar}' (kod {asciiCode}) 7-bit ASCII dışında! Aşama 5'te yalnızca İngilizce ASCII karakterler desteklenir.
                </div>
              )
            ) : (
              <div className="text-xs text-slate-500">Bir karakter girin.</div>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Aşama 0 – Çalışma Ortamının Hazırlanması (5 dk)
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Python dosyalarını bilgisayarınızda da çalıştıracaksanız aşağıdaki adımları tamamlayın; tüm uygulamalar bu web laboratuvarında da doğrudan çalışır.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            {checks.filter(Boolean).length} / {STAGE0_TASKS.length} tamamlandı
          </span>
        </div>

        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
          {STAGE0_TASKS.map((task, idx) => {
            const done = checks[idx];
            return (
              <button
                key={task.title}
                type="button"
                onClick={() => onToggleCheck(idx)}
                className="w-full text-left flex items-start gap-3.5 p-4 hover:bg-slate-50 transition-colors"
              >
                {done ? (
                  <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className={`text-sm font-medium ${done ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                    {idx + 1}. {task.title}
                  </div>
                  <div className="text-xs text-slate-600">{task.detail}</div>
                  <code className="inline-block mt-1 rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-800">
                    {task.cmd}
                  </code>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onNextStage}
            className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
          >
            Aşama 1'e Geç
          </button>
        </div>
      </section>
    </div>
  );
}
