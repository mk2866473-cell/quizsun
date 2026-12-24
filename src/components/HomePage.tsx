import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Flame,
  Play,
  PlusCircle,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Grade, GRADES, Quiz } from '../types/quiz';
import { DailyQuizStatus, formatDailyDate } from '../utils/dailyQuiz';
import { AdBanner } from './AdBanner';
import { QuizCard } from './QuizCard';

interface HomePageProps {
  readyQuizzes: Quiz[];
  dailyDateKey: string;
  dailyStatus: DailyQuizStatus;
  onPlayDailyQuiz: () => void;
  onViewDailyResults: () => void;
  onCreateQuiz: () => void;
  onPlayDemo: () => void;
  onBrowseLibrary: (gradeFilter?: Grade) => void;
  onPlayQuiz: (quiz: Quiz) => void;
  onShareQuiz: (quiz: Quiz) => void;
  onPrintWorksheet: (quiz: Quiz) => void;
  onPrintKey: (quiz: Quiz) => void;
}

export function HomePage({
  readyQuizzes,
  dailyDateKey,
  dailyStatus,
  onPlayDailyQuiz,
  onViewDailyResults,
  onCreateQuiz,
  onPlayDemo,
  onBrowseLibrary,
  onPlayQuiz,
  onShareQuiz,
  onPrintWorksheet,
  onPrintKey,
}: HomePageProps) {
  const [selectedGrade, setSelectedGrade] = useState<Grade | 'all'>('all');
  const [imageError, setImageError] = useState(false);

  const displayedQuizzes =
    selectedGrade === 'all'
      ? readyQuizzes.slice(0, 9)
      : readyQuizzes.filter((q) => q.grade === selectedGrade);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 pb-24 md:pb-14">
      {/* Hero Section */}
      <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 lg:p-12 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-sm font-bold text-blue-600 mb-3">
              For Teachers &amp; Students · Class 1 to 8 · 100% Free
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-[1.15] tracking-tight text-balance">
              FREE Quiz Maker — Create a Quiz in 2 Minutes
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Build interactive multiple-choice quizzes for your classroom with
              zero sign-ups. Share a link, QR code, WhatsApp invite, or print
              student worksheets and teacher answer keys instantly.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onCreateQuiz}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-2xl bg-blue-600 text-white text-base font-bold hover:bg-blue-700 active:scale-[0.98] transition-all shadow-sm cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-5 h-5" aria-hidden="true" />
                <span>Create Quiz</span>
              </button>
              <button
                type="button"
                onClick={onPlayDemo}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-2xl bg-amber-400 text-slate-950 text-base font-bold hover:bg-amber-300 active:scale-[0.98] transition-all shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                <span>Play Demo</span>
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-slate-700">
              <div className="flex items-center gap-2.5 font-medium">
                <Zap className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                <span>No Login Required</span>
              </div>
              <div className="flex items-center gap-2.5 font-medium">
                <QrCode className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                <span>Instant Link &amp; QR Share</span>
              </div>
              <div className="flex items-center gap-2.5 font-medium">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                <span>Print Worksheets &amp; Keys</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex">
            <div className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-sky-50 min-h-[240px] lg:h-full flex items-center justify-center">
              {!imageError ? (
                <img
                  src="/src/assets/images/quizpop_classroom_hero_1797417943700.jpg"
                  alt="Colorful classroom desk with books, globe, and learning shapes"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="p-8 text-center">
                  <p className="font-display text-2xl font-bold text-blue-700">
                    64 Ready Quizzes
                  </p>
                  <p className="text-sm text-slate-600 mt-1">
                    Class 1 to 8 · 6 Subjects
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Daily Quiz Section */}
      <section
        aria-labelledby="daily-quiz-heading"
        className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 flex-1 min-w-0">
            <p className="text-sm font-bold text-blue-600 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Daily Quiz</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatDailyDate(dailyDateKey)}</span>
              {dailyStatus.isCompletedToday && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Completed</span>
                  </span>
                </>
              )}
            </p>

            <h2
              id="daily-quiz-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-slate-900"
            >
              {dailyStatus.isCompletedToday
                ? "Today's Daily Quiz Completed"
                : "Today's 10-Question Daily Quiz"}
            </h2>

            {dailyStatus.isCompletedToday ? (
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base font-semibold text-slate-800 tabular-nums">
                  <span>
                    Today&apos;s score:{' '}
                    <strong className="text-emerald-700">
                      {dailyStatus.todayScore ?? 0}/{dailyStatus.todayTotal}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Flame
                      className="w-4 h-4 text-amber-500 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {dailyStatus.streak}-day streak
                    </span>
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  Come back tomorrow for a new Daily Quiz. Replays let you
                  practice without changing today&apos;s score or streak.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <p className="text-base text-slate-600 max-w-2xl">
                  10 questions picked deterministically for today from our
                  Class 1–8 bank. Same challenge for everyone today, fresh
                  questions every day.
                </p>
                {dailyStatus.streak > 0 && (
                  <p className="text-sm font-semibold text-amber-700 flex items-center gap-1.5 tabular-nums">
                    <Flame
                      className="w-4 h-4 text-amber-500 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Active streak: {dailyStatus.streak}{' '}
                      {dailyStatus.streak === 1 ? 'day' : 'days'} — finish
                      today&apos;s quiz to keep it going
                    </span>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {dailyStatus.isCompletedToday ? (
              <>
                {dailyStatus.todayRecords && (
                  <button
                    type="button"
                    onClick={onViewDailyResults}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-2xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span>View Today&apos;s Results</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onPlayDailyQuiz}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-2xl bg-slate-100 text-slate-800 text-sm font-bold hover:bg-slate-200 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Practice Again</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onPlayDailyQuiz}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-2xl bg-blue-600 text-white text-base font-bold hover:bg-blue-700 active:scale-[0.98] transition-all shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                <span>Play Daily Quiz</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Ad Placeholder — Homepage Only */}
      <AdBanner slotLabel="Homepage Sponsor Banner · Kid-Safe Classroom Supplies & Books" />

      {/* Ready-Quiz Library Preview Grid */}
      <section aria-labelledby="ready-library-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2
              id="ready-library-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-slate-900"
            >
              Ready-to-Play Quiz Library
            </h2>
            <p className="text-slate-600 mt-1 text-base">
              Pick a grade below to launch a 10-question classroom quiz right
              away or print worksheets.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onBrowseLibrary(
                selectedGrade === 'all' ? undefined : selectedGrade
              )
            }
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap self-start sm:self-auto min-h-[44px]"
          >
            <span>Browse All {readyQuizzes.length} Quizzes</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Grade Filter Tabs */}
        <div
          role="group"
          aria-label="Filter quizzes by grade"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setSelectedGrade('all')}
            className={`px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              selectedGrade === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Featured Mix
          </button>
          {GRADES.map((grade) => (
            <button
              key={grade}
              type="button"
              onClick={() => setSelectedGrade(grade)}
              className={`px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                selectedGrade === grade
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Class {grade}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedQuizzes.map((quiz) => (
            <QuizCard
              key={quiz.id}
              quiz={quiz}
              onPlay={onPlayQuiz}
              onShare={onShareQuiz}
              onPrintWorksheet={onPrintWorksheet}
              onPrintKey={onPrintKey}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
