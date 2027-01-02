import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileText, Key, Printer, X } from 'lucide-react';
import { Quiz } from '../types/quiz';
import { getTextDir, hasRtlText } from '../utils/rtl';

interface PrintModalProps {
  quiz: Quiz | null;
  initialMode?: 'worksheet' | 'answer-key';
  onClose: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function PrintModal({
  quiz,
  initialMode = 'worksheet',
  onClose,
}: PrintModalProps) {
  const [mode, setMode] = useState<'worksheet' | 'answer-key'>(initialMode);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!quiz) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [quiz, onClose]);

  if (!quiz) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print-modal-root"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="bg-white rounded-3xl border border-slate-200 max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl my-8 max-h-[90vh] flex flex-col print-modal-panel"
      >
        {/* Modal Header (No Print) */}
        <div className="flex items-center justify-between gap-4 no-print shrink-0 pb-4 border-b border-slate-200">
          <div>
            <h2
              id="print-modal-title"
              className="font-display text-2xl font-extrabold text-slate-900"
            >
              Print Quiz Material
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              <bdi dir={getTextDir(quiz.title)}>{quiz.title}</bdi>{' '}
              <span aria-hidden="true">·</span>{' '}
              {quiz.isDaily
                ? 'Class 1–12 Mix'
                : `Class ${quiz.grade} · ${quiz.subject}`}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close print dialog"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Switcher Tabs (No Print) */}
        <div
          role="group"
          aria-label="Select print type"
          className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl no-print shrink-0"
        >
          <button
            type="button"
            onClick={() => setMode('worksheet')}
            aria-pressed={mode === 'worksheet'}
            className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold transition-colors motion-reduce:transition-none cursor-pointer ${
              mode === 'worksheet'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Student Worksheet (No Answers)</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('answer-key')}
            aria-pressed={mode === 'answer-key'}
            className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold transition-colors motion-reduce:transition-none cursor-pointer ${
              mode === 'answer-key'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Key className="w-4 h-4" aria-hidden="true" />
            <span>Teacher Answer Key</span>
          </button>
        </div>

        {/* Printable Document Preview Area */}
        <div className="flex-1 overflow-y-auto bg-slate-100 p-6 rounded-2xl border border-slate-200 print-modal-scroll">
          <div className="bg-white rounded-xl shadow-sm border border-slate-300 p-8 max-w-2xl mx-auto space-y-6 print:shadow-none print:border-0 print:p-0">
            {/* Printable Header */}
            <div className="text-center space-y-2 border-b border-slate-300 pb-5">
              <div className="flex items-center justify-center gap-2 text-blue-700 font-display font-extrabold text-sm tracking-wider uppercase">
                <span>QuizSun Education</span>
                <span>·</span>
                <span>
                  {quiz.isDaily
                    ? 'Daily Challenge · Class 1–12 Mix'
                    : `Class ${quiz.grade} ${quiz.subject}`}
                </span>
              </div>
              <h1
                dir={getTextDir(quiz.title)}
                className={`font-display text-2xl font-extrabold text-slate-900 ${
                  hasRtlText(quiz.title) ? 'text-right' : ''
                }`}
              >
                {quiz.title}
              </h1>
              {quiz.teacherName && (
                <p className="text-sm font-medium text-slate-600">
                  Teacher:{' '}
                  <bdi dir={getTextDir(quiz.teacherName)}>
                    {quiz.teacherName}
                  </bdi>
                </p>
              )}

              {mode === 'answer-key' && (
                <div className="inline-block bg-emerald-100 text-emerald-800 font-display text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mt-2">
                  Teacher Answer Key
                </div>
              )}
            </div>

            {/* Student Name & Details Box (Worksheet only) */}
            {mode === 'worksheet' && (
              <div className="border border-slate-400 rounded-xl p-4 space-y-3 bg-slate-50/50 print:bg-white">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-medium text-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="whitespace-nowrap font-bold">Student Name:</span>
                    <div className="flex-1 border-b border-slate-400 h-6" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="whitespace-nowrap font-bold">Roll No / Class:</span>
                    <div className="flex-1 border-b border-slate-400 h-6" />
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                  <span className="whitespace-nowrap font-bold">Date:</span>
                  <div className="w-48 border-b border-slate-400 h-6" />
                  <span className="ml-4 whitespace-nowrap font-bold">Score:</span>
                  <div className="w-24 border-b border-slate-400 h-6" />
                </div>
              </div>
            )}

            {/* Questions List */}
            <div className="space-y-6 pt-2">
              {quiz.questions.map((item, qIdx) => {
                const isAnswerKey = mode === 'answer-key';

                return (
                  <div
                    key={item.id}
                    className="space-y-2.5 break-inside-avoid pb-4 border-b border-slate-200 last:border-0"
                  >
                    <p
                      dir={getTextDir(item.question)}
                      className={`font-display font-bold text-slate-900 text-base tabular-nums ${
                        hasRtlText(item.question) ? 'text-right' : ''
                      }`}
                    >
                      {qIdx + 1}. {item.question}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-4">
                      {item.options.map((optText, optIdx) => {
                        const isCorrect = optIdx === item.correctIndex;

                        return (
                          <div
                            key={optIdx}
                            className={`flex items-center gap-2.5 text-sm ${
                              isAnswerKey && isCorrect
                                ? 'font-bold text-emerald-900 bg-emerald-50 p-2 rounded-lg border border-emerald-300'
                                : 'text-slate-700'
                            }`}
                          >
                            <span className="w-6 h-6 rounded-md bg-slate-100 border border-slate-300 flex items-center justify-center font-bold text-xs shrink-0 text-slate-800">
                              {OPTION_LETTERS[optIdx]}
                            </span>
                            <span
                              dir={getTextDir(optText)}
                              className={`flex-1 ${
                                hasRtlText(optText) ? 'text-right' : ''
                              }`}
                            >
                              {optText}
                            </span>
                            {isAnswerKey && isCorrect && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                                Correct
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Printable Footer */}
            <div className="pt-6 border-t border-slate-300 text-center text-xs text-slate-500">
              <p>
                QuizSun Free Educational Quiz Maker · Created for Teachers &amp; Students · quizsun.app
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer (No Print) */}
        <div className="flex items-center justify-between gap-4 pt-2 no-print shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-slate-200 text-slate-800 text-sm font-bold hover:bg-slate-300 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-blue-600 text-white text-base font-bold hover:bg-blue-700 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all cursor-pointer shadow-sm"
          >
            <Printer className="w-5 h-5" aria-hidden="true" />
            <span>Print {mode === 'worksheet' ? 'Student Worksheet' : 'Answer Key'} Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}
