import {
  BookOpen,
  Calculator,
  FileText,
  FlaskConical,
  Globe,
  Key,
  Landmark,
  Lightbulb,
  Play,
  Share2,
} from 'lucide-react';
import { Grade, Quiz, Subject } from '../types/quiz';

interface QuizCardProps {
  quiz: Quiz;
  onPlay: (quiz: Quiz) => void;
  onShare: (quiz: Quiz) => void;
  onPrintWorksheet: (quiz: Quiz) => void;
  onPrintKey: (quiz: Quiz) => void;
}

const SUBJECT_STYLES: Record<
  Subject,
  { bg: string; text: string; icon: typeof Calculator }
> = {
  Maths: { bg: 'bg-blue-50', text: 'text-blue-700', icon: Calculator },
  English: { bg: 'bg-violet-50', text: 'text-violet-700', icon: BookOpen },
  Science: { bg: 'bg-emerald-50', text: 'text-emerald-700', icon: FlaskConical },
  'General Knowledge': {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    icon: Lightbulb,
  },
  Geography: { bg: 'bg-sky-50', text: 'text-sky-700', icon: Globe },
  History: { bg: 'bg-rose-50', text: 'text-rose-700', icon: Landmark },
};

const GRADE_ACCENT_COLORS: Record<Grade, string> = {
  1: 'text-emerald-700',
  2: 'text-sky-700',
  3: 'text-blue-700',
  4: 'text-violet-700',
  5: 'text-amber-700',
  6: 'text-teal-700',
  7: 'text-indigo-700',
  8: 'text-rose-700',
  9: 'text-cyan-700',
  10: 'text-fuchsia-700',
  11: 'text-orange-700',
  12: 'text-pink-700',
};

export function QuizCard({
  quiz,
  onPlay,
  onShare,
  onPrintWorksheet,
  onPrintKey,
}: QuizCardProps) {
  const style = SUBJECT_STYLES[quiz.subject];
  const SubjectIcon = style.icon;
  const gradeAccent = GRADE_ACCENT_COLORS[quiz.grade];

  return (
    <article className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4 shadow-sm hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 motion-reduce:transition-none transition-all duration-150">
      <div className="flex items-start gap-3.5">
        <div
          className={`w-11 h-11 rounded-xl ${style.bg} ${style.text} flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <SubjectIcon className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-bold text-slate-900 leading-snug break-words">
            {quiz.title}
          </h3>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            <span className={`font-bold ${gradeAccent}`}>
              Class {quiz.grade}
            </span>{' '}
            <span aria-hidden="true">·</span> {quiz.subject}{' '}
            <span aria-hidden="true">·</span> {quiz.questions.length} Questions
          </p>
        </div>
      </div>

      <div className="space-y-2 pt-2.5 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPlay(quiz)}
            aria-label={`Play ${quiz.title}`}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all duration-150 cursor-pointer whitespace-nowrap shadow-xs"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Play Quiz</span>
          </button>
          <button
            type="button"
            onClick={() => onShare(quiz)}
            aria-label={`Share ${quiz.title}`}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all duration-150 cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
            <span>Share</span>
          </button>
        </div>

        {/* Print Options */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onPrintWorksheet(quiz)}
            aria-label={`Print worksheet for ${quiz.title}`}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 hover:border-slate-300 transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
            <span>Print Worksheet</span>
          </button>
          <button
            type="button"
            onClick={() => onPrintKey(quiz)}
            aria-label={`Print answer key for ${quiz.title}`}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 hover:border-slate-300 transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <Key className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            <span>Answer Key</span>
          </button>
        </div>
      </div>
    </article>
  );
}
