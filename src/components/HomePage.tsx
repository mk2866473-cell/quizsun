import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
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
import { QuizCard } from './QuizCard';

interface HomePageProps {
  readyQuizzes: Quiz[];
  dailyDateKey: string;
  dailyStatus: DailyQuizStatus;
  onPlayDailyQuiz: () => void;
  onViewDailyResults: () => void;
  onCreateQuiz: () => void;
  onPlayDemo: () => void;
  onOpenTeacherResults: () => void;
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
  onOpenTeacherResults,
  onBrowseLibrary,
  onPlayQuiz,
  onShareQuiz,
  onPrintWorksheet,
  onPrintKey,
}: HomePageProps) {
  const [selectedGrade, setSelectedGrade] = useState<Grade | 'all'>('all');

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
              For Teachers &amp; Students · Class 1 to 12 · 100% Free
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
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-2xl bg-blue-600 text-white text-base font-bold hover:bg-blue-700 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all shadow-sm cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-5 h-5" aria-hidden="true" />
                <span>Create Quiz</span>
              </button>
              <button
                type="button"
                onClick={onPlayDemo}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-2xl bg-amber-400 text-slate-950 text-base font-bold hover:bg-amber-300 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                <span>Play Demo</span>
              </button>
              <a
                href="#/teacher-results"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenTeacherResults();
                }}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-2xl bg-slate-100 text-slate-800 text-base font-bold hover:bg-slate-200 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all cursor-pointer whitespace-nowrap"
              >
                <ClipboardCheck className="w-5 h-5 text-blue-600" aria-hidden="true" />
                <span>Teacher Results</span>
              </a>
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
            <div className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-gradient-to-br from-sky-50 via-blue-50/70 to-amber-50/80 min-h-[250px] lg:h-full flex items-center justify-center p-4 sm:p-6">
              <svg
                viewBox="0 0 420 340"
                className="w-full h-auto max-w-[380px] select-none"
                role="img"
                aria-label="Illustration of stacked books, an open notebook, pencil, stars, and learning shapes"
              >
                {/* Soft Background Geometric Halos */}
                <circle cx="215" cy="165" r="128" fill="#E0F2FE" />
                <circle cx="322" cy="86" r="46" fill="#FEF3C7" />
                <circle cx="96" cy="240" r="38" fill="#DBEAFE" />

                {/* Subtle Dot Grid */}
                <g fill="#93C5FD" opacity="0.55">
                  <circle cx="52" cy="48" r="3" />
                  <circle cx="72" cy="48" r="3" />
                  <circle cx="52" cy="68" r="3" />
                  <circle cx="72" cy="68" r="3" />
                  <circle cx="352" cy="264" r="3" />
                  <circle cx="372" cy="264" r="3" />
                  <circle cx="352" cy="284" r="3" />
                  <circle cx="372" cy="284" r="3" />
                </g>

                {/* Learning Tile: Letter A */}
                <g transform="translate(56 88) rotate(-8)">
                  <rect
                    x="0"
                    y="0"
                    width="64"
                    height="64"
                    rx="16"
                    fill="#FFFFFF"
                    stroke="#BFDBFE"
                    strokeWidth="2.5"
                  />
                  <rect x="7" y="7" width="50" height="50" rx="11" fill="#EFF6FF" />
                  <text
                    x="32"
                    y="42"
                    textAnchor="middle"
                    fill="#2563EB"
                    fontSize="28"
                    fontWeight="800"
                    fontFamily="Outfit, sans-serif"
                  >
                    A
                  </text>
                </g>

                {/* Learning Tile: 1+2 */}
                <g transform="translate(292 66) rotate(7)">
                  <rect
                    x="0"
                    y="0"
                    width="74"
                    height="58"
                    rx="15"
                    fill="#FFFFFF"
                    stroke="#FDE68A"
                    strokeWidth="2.5"
                  />
                  <rect x="6" y="6" width="62" height="46" rx="10" fill="#FFFBEB" />
                  <text
                    x="37"
                    y="36"
                    textAnchor="middle"
                    fill="#B45309"
                    fontSize="22"
                    fontWeight="800"
                    fontFamily="Outfit, sans-serif"
                  >
                    1+2
                  </text>
                </g>

                {/* Geometric Set-Square Triangle */}
                <g transform="translate(296 178) rotate(12)">
                  <polygon
                    points="0,68 68,68 0,0"
                    fill="#D1FAE5"
                    stroke="#10B981"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <polygon
                    points="12,56 42,56 12,26"
                    fill="#FFFFFF"
                    stroke="#10B981"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Stacked Books Base */}
                <g transform="translate(88 232)">
                  {/* Bottom Green Book */}
                  <rect
                    x="8"
                    y="30"
                    width="224"
                    height="30"
                    rx="8"
                    fill="#10B981"
                    stroke="#047857"
                    strokeWidth="2"
                  />
                  <rect x="26" y="36" width="194" height="18" rx="4" fill="#ECFDF5" />
                  <line x1="56" y1="45" x2="188" y2="45" stroke="#A7F3D0" strokeWidth="2.5" strokeLinecap="round" />

                  {/* Middle Blue Book */}
                  <rect
                    x="22"
                    y="2"
                    width="196"
                    height="28"
                    rx="8"
                    fill="#2563EB"
                    stroke="#1D4ED8"
                    strokeWidth="2"
                  />
                  <rect x="38" y="8" width="168" height="16" rx="4" fill="#EFF6FF" />
                  <line x1="68" y1="16" x2="178" y2="16" stroke="#BFDBFE" strokeWidth="2.5" strokeLinecap="round" />
                </g>

                {/* Open Book Centerpiece */}
                <g transform="translate(110 132)">
                  {/* Book Cover */}
                  <rect
                    x="0"
                    y="12"
                    width="200"
                    height="96"
                    rx="12"
                    fill="#1E40AF"
                  />
                  {/* Left Page */}
                  <path
                    d="M10 16 C48 8, 84 10, 100 22 L100 100 C82 90, 46 88, 10 96 Z"
                    fill="#FFFFFF"
                    stroke="#DBEAFE"
                    strokeWidth="2"
                  />
                  {/* Right Page */}
                  <path
                    d="M190 16 C152 8, 116 10, 100 22 L100 100 C118 90, 154 88, 190 96 Z"
                    fill="#F8FAFC"
                    stroke="#DBEAFE"
                    strokeWidth="2"
                  />
                  {/* Page Lines Left */}
                  <line x1="26" y1="36" x2="82" y2="34" stroke="#93C5FD" strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="26" y1="50" x2="78" y2="48" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
                  <line x1="26" y1="64" x2="84" y2="62" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
                  <line x1="26" y1="78" x2="66" y2="76" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
                  {/* Page Lines Right */}
                  <rect x="116" y="30" width="56" height="24" rx="6" fill="#FEF3C7" stroke="#FBBF24" strokeWidth="1.5" />
                  <line x1="116" y1="66" x2="172" y2="68" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
                  <line x1="116" y1="80" x2="158" y2="82" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
                </g>

                {/* Angled Classic Pencil */}
                <g transform="translate(232 92) rotate(32)">
                  {/* Eraser */}
                  <rect x="0" y="0" width="16" height="16" rx="4" fill="#FB7185" />
                  {/* Ferrule */}
                  <rect x="0" y="13" width="16" height="7" fill="#CBD5E1" />
                  {/* Body */}
                  <rect x="0" y="20" width="16" height="74" fill="#FBBF24" stroke="#D97706" strokeWidth="1.5" />
                  <line x1="5.5" y1="21" x2="5.5" y2="93" stroke="#F59E0B" strokeWidth="1.5" />
                  <line x1="10.5" y1="21" x2="10.5" y2="93" stroke="#F59E0B" strokeWidth="1.5" />
                  {/* Wood Cone & Graphite Tip */}
                  <polygon points="0,94 16,94 8,112" fill="#FDE68A" />
                  <polygon points="5,105 11,105 8,112" fill="#1E293B" />
                </g>

                {/* Crisp 5-Point Stars & Sparkle Shapes */}
                <path
                  d="M210 42 L215.5 53 L227.5 54.8 L218.8 63.3 L220.8 75.3 L210 69.6 L199.2 75.3 L201.2 63.3 L192.5 54.8 L204.5 53 Z"
                  fill="#FBBF24"
                  stroke="#D97706"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M150 68 L153.2 74.5 L160.4 75.5 L155.2 80.5 L156.4 87.6 L150 84.3 L143.6 87.6 L144.8 80.5 L139.6 75.5 L146.8 74.5 Z"
                  fill="#38BDF8"
                />
                <path
                  d="M72 192 L75.2 198.5 L82.4 199.5 L77.2 204.5 L78.4 211.6 L72 208.3 L65.6 211.6 L66.8 204.5 L61.6 199.5 L68.8 198.5 Z"
                  fill="#A78BFA"
                />
                <circle cx="348" cy="148" r="7" fill="#34D399" />
                <circle cx="106" cy="56" r="5" fill="#FBBF24" />
              </svg>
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
                  Class 1–12 bank. Same challenge for everyone today, fresh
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
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-2xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span>View Today&apos;s Results</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onPlayDailyQuiz}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-2xl bg-slate-100 text-slate-800 text-sm font-bold hover:bg-slate-200 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Practice Again</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onPlayDailyQuiz}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-2xl bg-blue-600 text-white text-base font-bold hover:bg-blue-700 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                <span>Play Daily Quiz</span>
              </button>
            )}
          </div>
        </div>
      </section>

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
            aria-pressed={selectedGrade === 'all'}
            className={`px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold transition-all duration-150 motion-reduce:transition-none cursor-pointer whitespace-nowrap ${
              selectedGrade === 'all'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
            }`}
          >
            Featured Mix
          </button>
          {GRADES.map((grade) => (
            <button
              key={grade}
              type="button"
              onClick={() => setSelectedGrade(grade)}
              aria-pressed={selectedGrade === grade}
              className={`px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold transition-all duration-150 motion-reduce:transition-none cursor-pointer whitespace-nowrap tabular-nums ${
                selectedGrade === grade
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              Class {grade}
            </button>
          ))}
        </div>

        {/* Grid */}
        {displayedQuizzes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedQuizzes.map((quiz) => (
              <QuizCard
                key={`${quiz.id}-${quiz.title}`}
                quiz={quiz}
                onPlay={onPlayQuiz}
                onShare={onShareQuiz}
                onPrintWorksheet={onPrintWorksheet}
                onPrintKey={onPrintKey}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-4 shadow-sm">
            <h3 className="font-display text-xl font-bold text-slate-900">
              No Class {selectedGrade} ready quizzes yet
            </h3>
            <p className="text-slate-600 max-w-md mx-auto">
              Ready-to-play Class {selectedGrade} quizzes are coming soon. You
              can create your own Class {selectedGrade} quiz in 2 minutes or
              explore the full library.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onCreateQuiz}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                <span>Create Class {selectedGrade} Quiz</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedGrade('all')}
                className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl bg-slate-100 text-slate-800 text-sm font-bold hover:bg-slate-200 cursor-pointer"
              >
                Show Featured Mix
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
