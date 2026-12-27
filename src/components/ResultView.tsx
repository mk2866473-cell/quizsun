import { useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Flame,
  Home,
  PlusCircle,
  Printer,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { PlayAnswerRecord, Quiz } from '../types/quiz';
import { getTextDir, hasRtlText } from '../utils/rtl';
import { playCelebrationSound } from '../utils/soundEffects';

export interface DailyResultSummary {
  streak: number;
  isReplay: boolean;
  recordedScore: number;
  recordedTotal: number;
  isViewingSaved?: boolean;
}

interface ResultViewProps {
  quiz: Quiz;
  records: PlayAnswerRecord[];
  dailyResultInfo?: DailyResultSummary | null;
  isMuted: boolean;
  onToggleMute: () => void;
  onPlayAgain: () => void;
  onCreateOwnQuiz: () => void;
  onBackHome: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function ResultView({
  quiz,
  records,
  dailyResultInfo,
  isMuted,
  onToggleMute,
  onPlayAgain,
  onCreateOwnQuiz,
  onBackHome,
}: ResultViewProps) {
  const celebratedRef = useRef(false);

  const total = quiz.questions.length;
  const score = records.filter((r) => r.isCorrect).length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  useEffect(() => {
    if (!celebratedRef.current) {
      celebratedRef.current = true;
      if (percentage >= 40 && !dailyResultInfo?.isViewingSaved) {
        playCelebrationSound(isMuted);
      }
    }
  }, [percentage, isMuted, dailyResultInfo?.isViewingSaved]);

  let starsEarned = 1;
  if (percentage >= 90) starsEarned = 5;
  else if (percentage >= 75) starsEarned = 4;
  else if (percentage >= 55) starsEarned = 3;
  else if (percentage >= 35) starsEarned = 2;

  let praiseText = 'Good try! Practice makes perfect.';
  if (percentage >= 90) praiseText = 'Superstar! Amazing score!';
  else if (percentage >= 70) praiseText = 'Awesome job! Well done!';
  else if (percentage >= 50) praiseText = 'Nice effort! Keep learning!';

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between no-print">
          <span className="font-display text-xl font-extrabold text-slate-900">
            QuizSun
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-rose-600" aria-hidden="true" />
              ) : (
                <Volume2 className="w-5 h-5 text-blue-600" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Back to Home</span>
            </button>
          </div>
        </div>

        {/* Main Scorecard */}
        <section className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-10 text-center space-y-6 shadow-sm print-card">
          <div className="space-y-1.5">
            <p className="text-sm font-bold text-blue-600">
              {quiz.isDaily ? (
                <>
                  Daily Challenge <span aria-hidden="true">·</span> Class 1–10 Mix
                </>
              ) : (
                <>
                  Class {quiz.grade} <span aria-hidden="true">·</span>{' '}
                  {quiz.subject}
                </>
              )}
            </p>
            <h1
              dir={getTextDir(quiz.title)}
              className={`font-display text-2xl sm:text-3xl font-bold text-slate-900 ${
                hasRtlText(quiz.title) ? 'text-right' : ''
              }`}
            >
              {quiz.title}
            </h1>
            {quiz.teacherName && (
              <p className="text-sm text-slate-600">
                Quiz by{' '}
                <bdi dir={getTextDir(quiz.teacherName)}>
                  {quiz.teacherName}
                </bdi>
              </p>
            )}
          </div>

          {/* Stars */}
          <div
            aria-label={`${starsEarned} out of 5 stars`}
            className="flex items-center justify-center gap-2 py-1"
          >
            {[1, 2, 3, 4, 5].map((starIndex) => {
              const filled = starIndex <= starsEarned;
              return (
                <Star
                  key={starIndex}
                  className={`w-10 h-10 sm:w-12 sm:h-12 ${
                    filled
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-200 fill-slate-100'
                  }`}
                  aria-hidden="true"
                />
              );
            })}
          </div>

          {/* Score Headline */}
          <div className="space-y-2">
            <p className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tabular-nums">
              You Got {score}/{total}
            </p>
            <p className="text-lg font-semibold text-slate-700">{praiseText}</p>
            <p className="text-sm font-semibold text-slate-500 tabular-nums">
              Accuracy: {percentage}%
            </p>
          </div>

          {quiz.isDaily && dailyResultInfo && (
            <div className="max-w-lg mx-auto rounded-2xl bg-slate-50 border border-slate-200 px-5 py-4 space-y-1.5 text-sm text-slate-700">
              <p className="font-bold text-slate-900 inline-flex items-center justify-center gap-1.5 tabular-nums">
                <Flame className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
                <span>
                  Current Streak: {dailyResultInfo.streak}{' '}
                  {dailyResultInfo.streak === 1 ? 'day' : 'days'}
                </span>
              </p>
              {dailyResultInfo.isReplay && (
                <p className="font-medium text-slate-700 tabular-nums">
                  Practice replay — today&apos;s recorded score remains{' '}
                  <strong>
                    {dailyResultInfo.recordedScore}/
                    {dailyResultInfo.recordedTotal}
                  </strong>
                  .
                </p>
              )}
              <p className="text-slate-600">
                Come back tomorrow for a new Daily Quiz!
              </p>
            </div>
          )}

          {/* Primary Result Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 no-print">
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-2xl bg-blue-600 text-white text-base font-bold hover:bg-blue-700 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>{quiz.isDaily ? 'Practice Again' : 'Play Again'}</span>
            </button>

            <button
              type="button"
              onClick={onCreateOwnQuiz}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-2xl bg-amber-400 text-slate-950 text-base font-bold hover:bg-amber-300 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-5 h-5" aria-hidden="true" />
              <span>Create Your Own Quiz</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-2xl bg-slate-100 text-slate-800 text-base font-bold hover:bg-slate-200 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-5 h-5" aria-hidden="true" />
              <span>Print Result</span>
            </button>
          </div>
        </section>

        {/* Answer Review List */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4 print-card">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Answer Summary
          </h2>
          <div className="divide-y divide-slate-100">
            {records.map((rec, idx) => (
              <div key={rec.questionId} className="py-4 first:pt-1 last:pb-1">
                <div className="flex items-start gap-3">
                  {rec.isCorrect ? (
                    <CheckCircle2
                      className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="w-5 h-5 text-rose-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <p
                      dir={getTextDir(rec.questionText)}
                      className={`font-semibold text-slate-900 text-base ${
                        hasRtlText(rec.questionText) ? 'text-right' : ''
                      }`}
                    >
                      {idx + 1}. {rec.questionText}
                    </p>
                    {(() => {
                      const selectedOpt =
                        rec.selectedIndex !== null
                          ? rec.options[rec.selectedIndex]
                          : null;
                      const correctOpt = rec.options[rec.correctIndex];
                      const selectedIsRtl = hasRtlText(selectedOpt);
                      const correctIsRtl = hasRtlText(correctOpt);

                      if (!selectedIsRtl && (!correctIsRtl || rec.isCorrect)) {
                        return (
                          <p className="text-sm text-slate-600">
                            Your answer:{' '}
                            <span
                              className={
                                rec.isCorrect
                                  ? 'font-bold text-emerald-700'
                                  : 'font-bold text-rose-700'
                              }
                            >
                              {rec.selectedIndex !== null
                                ? `${OPTION_LETTERS[rec.selectedIndex]}. ${selectedOpt}`
                                : 'Time ran out'}
                            </span>
                            {!rec.isCorrect && (
                              <>
                                {' '}
                                <span aria-hidden="true">·</span> Correct
                                answer:{' '}
                                <span className="font-bold text-emerald-700">
                                  {OPTION_LETTERS[rec.correctIndex]}.{' '}
                                  {correctOpt}
                                </span>
                              </>
                            )}
                          </p>
                        );
                      }

                      return (
                        <div className="text-sm text-slate-600 space-y-1">
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="shrink-0">Your answer:</span>
                            {rec.selectedIndex !== null ? (
                              <>
                                <span
                                  className={`shrink-0 ${
                                    rec.isCorrect
                                      ? 'font-bold text-emerald-700'
                                      : 'font-bold text-rose-700'
                                  }`}
                                >
                                  {OPTION_LETTERS[rec.selectedIndex]}.
                                </span>
                                <span
                                  dir={getTextDir(selectedOpt)}
                                  className={`${
                                    selectedIsRtl
                                      ? 'flex-1 min-w-0 text-right'
                                      : ''
                                  } ${
                                    rec.isCorrect
                                      ? 'font-bold text-emerald-700'
                                      : 'font-bold text-rose-700'
                                  }`}
                                >
                                  {selectedOpt}
                                </span>
                              </>
                            ) : (
                              <span className="font-bold text-rose-700">
                                Time ran out
                              </span>
                            )}
                          </div>
                          {!rec.isCorrect && (
                            <div className="flex flex-wrap items-baseline gap-1.5">
                              <span className="shrink-0">Correct answer:</span>
                              <span className="shrink-0 font-bold text-emerald-700">
                                {OPTION_LETTERS[rec.correctIndex]}.
                              </span>
                              <span
                                dir={getTextDir(correctOpt)}
                                className={`font-bold text-emerald-700 ${
                                  correctIsRtl
                                    ? 'flex-1 min-w-0 text-right'
                                    : ''
                                }`}
                              >
                                {correctOpt}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
