import { useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  FileText,
  Key,
  Play,
  PlusCircle,
  QrCode,
  Trash2,
} from 'lucide-react';
import { Quiz } from '../types/quiz';
import { buildShareUrl } from '../utils/quizStorage';
import { getTextDir, hasRtlText } from '../utils/rtl';

interface MyQuizzesPageProps {
  quizzes: Quiz[];
  justSavedId?: string | null;
  onPlayQuiz: (quiz: Quiz) => void;
  onShareQuiz: (quiz: Quiz) => void;
  onEditQuiz: (quiz: Quiz) => void;
  onDeleteQuiz: (quizId: string) => void;
  onPrintWorksheet: (quiz: Quiz) => void;
  onPrintKey: (quiz: Quiz) => void;
  onCreateNew: () => void;
  onBrowseLibrary: () => void;
}

export function MyQuizzesPage({
  quizzes,
  justSavedId,
  onPlayQuiz,
  onShareQuiz,
  onEditQuiz,
  onDeleteQuiz,
  onPrintWorksheet,
  onPrintKey,
  onCreateNew,
  onBrowseLibrary,
}: MyQuizzesPageProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleCopyLink = async (quiz: Quiz) => {
    const url = buildShareUrl(quiz);
    let copiedOk = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        copiedOk = true;
      }
    } catch {
      copiedOk = false;
    }

    if (!copiedOk) {
      try {
        const tempInput = document.createElement('textarea');
        tempInput.value = url;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        copiedOk = document.execCommand('copy');
        document.body.removeChild(tempInput);
      } catch {
        copiedOk = false;
      }
    }

    if (copiedOk) {
      setCopiedId(quiz.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === quiz.id ? null : prev));
      }, 2200);
    } else {
      onShareQuiz(quiz);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7 pb-24 md:pb-14">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            My Quizzes
          </h1>
          <p className="text-slate-600 mt-1 text-base">
            Saved privately in this browser. Share any quiz with a link, QR
            code, or WhatsApp, or print worksheets &amp; answer keys.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-2xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          <span>Create New Quiz</span>
        </button>
      </div>

      {quizzes.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-5 shadow-sm">
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              No saved quizzes yet
            </h2>
            <p className="text-slate-600 text-base">
              Create your first custom quiz in under 2 minutes, or explore 2,322
              ready-to-play quizzes in the library.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-2xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Create Quiz</span>
            </button>
            <button
              type="button"
              onClick={onBrowseLibrary}
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-2xl bg-slate-100 text-slate-800 text-sm font-bold hover:bg-slate-200 cursor-pointer"
            >
              <span>Browse Ready Library</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {quizzes.map((quiz) => {
            const isCopied = copiedId === quiz.id;
            const isConfirmingDelete = confirmDeleteId === quiz.id;
            const isJustSaved = justSavedId === quiz.id;

            return (
              <article
                key={quiz.id}
                className={`bg-white rounded-2xl border p-5 sm:p-6 shadow-sm hover:border-blue-200 transition-all motion-reduce:transition-none overflow-hidden ${
                  isJustSaved
                    ? 'border-emerald-400 ring-2 ring-emerald-100'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex flex-col gap-4 min-w-0">
                  <div className="space-y-1.5 min-w-0 w-full">
                    <div className="flex items-center gap-2.5 flex-wrap min-w-0 w-full">
                      <h2
                        dir={getTextDir(quiz.title)}
                        className={`font-display text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere] max-w-full ${
                          hasRtlText(quiz.title)
                            ? 'text-right flex-1 min-w-0'
                            : 'min-w-0'
                        }`}
                      >
                        {quiz.title}
                      </h2>
                      {isJustSaved && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Saved
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 tabular-nums break-words">
                      Class {quiz.grade} <span aria-hidden="true">·</span>{' '}
                      {quiz.subject} <span aria-hidden="true">·</span>{' '}
                      {quiz.questions.length}{' '}
                      {quiz.questions.length === 1 ? 'Question' : 'Questions'}
                      {quiz.teacherName ? (
                        <>
                          {' '}
                          <span aria-hidden="true">·</span> By{' '}
                          <bdi dir={getTextDir(quiz.teacherName)}>
                            {quiz.teacherName}
                          </bdi>
                        </>
                      ) : null}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onPlayQuiz(quiz)}
                      aria-label={`Play ${quiz.title}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>Play</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyLink(quiz)}
                      aria-label={
                        isCopied
                          ? `Copied link for ${quiz.title}`
                          : `Copy link for ${quiz.title}`
                      }
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold transition-colors motion-reduce:transition-none cursor-pointer whitespace-nowrap ${
                        isCopied
                          ? 'bg-emerald-700 text-white'
                          : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onShareQuiz(quiz)}
                      aria-label={`QR and WhatsApp share for ${quiz.title}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      <QrCode className="w-4 h-4" aria-hidden="true" />
                      <span>QR / WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onPrintWorksheet(quiz)}
                      aria-label={`Print worksheet for ${quiz.title}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      <FileText className="w-4 h-4 text-blue-600" aria-hidden="true" />
                      <span>Worksheet</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onPrintKey(quiz)}
                      aria-label={`Print answer key for ${quiz.title}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      <Key className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                      <span>Answer Key</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditQuiz(quiz)}
                      aria-label={`Edit ${quiz.title}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      <Edit3 className="w-4 h-4" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    {!isConfirmingDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(quiz.id)}
                        aria-label={`Delete ${quiz.title}`}
                        className="inline-flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold hover:bg-rose-100 cursor-pointer whitespace-nowrap"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteQuiz(quiz.id);
                            setConfirmDeleteId(null);
                          }}
                          aria-label={`Confirm delete ${quiz.title}`}
                          className="px-3.5 py-2.5 min-h-[44px] rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 cursor-pointer whitespace-nowrap"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          aria-label={`Cancel deleting ${quiz.title}`}
                          className="px-3 py-2.5 min-h-[44px] rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
