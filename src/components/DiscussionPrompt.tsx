import { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

interface DiscussionPromptProps {
  question: string;
  value: string;
  onChange: (val: string) => void;
  modelAnswer: string;
  placeholder?: string;
}

export function DiscussionPrompt({
  question,
  value,
  onChange,
  modelAnswer,
  placeholder = 'Yanıtınızı buraya yazın...',
}: DiscussionPromptProps) {
  const [showHint, setShowHint] = useState(false);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-semibold text-slate-900 leading-relaxed">{question}</p>
        <button
          type="button"
          onClick={() => setShowHint((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0 py-1 px-2.5 rounded-lg border border-teal-200 bg-teal-50/60 transition-colors"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>{showHint ? 'İpucunu Gizle' : 'Örnek Yanıt'}</span>
          {showHint ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15 transition-colors"
      />

      {showHint && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 leading-relaxed">
          <span className="font-semibold text-slate-900">Değerlendirme Notu: </span>
          {modelAnswer}
        </div>
      )}
    </div>
  );
}
