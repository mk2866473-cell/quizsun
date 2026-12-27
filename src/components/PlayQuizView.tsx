import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Key,
  Play,
  Share2,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import { PlayAnswerRecord, Quiz, QuizQuestion } from '../types/quiz';
import { DailyQuizStatus } from '../utils/dailyQuiz';
import {
  playCorrectSound,
  playWrongSound,
} from '../utils/soundEffects';
import { getTextDir, hasRtlText } from '../utils/rtl';

interface PlayQuizViewProps {
  quiz: Quiz;
  dailyStatus?: DailyQuizStatus;
  isMuted: boolean;
  onToggleMute: () => void;
  onFinish: (records: PlayAnswerRecord[]) => void;
  onExit: () => void;
  onShare: (quiz: Quiz) => void;
  onPrintWorksheet: (quiz: Quiz) => void;
  onPrintKey: (quiz: Quiz) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const IDLE_BUTTON_THEMES = [
  'bg-sky-600 hover:bg-sky-700 text-white border-sky-700',
  'bg-amber-400 hover:bg-amber-500 text-slate-950 border-amber-500',
  'bg-violet-600 hover:bg-violet-700 text-white border-violet-700',
  'bg-teal-600 hover:bg-teal-700 text-white border-teal-700',
] as const;

function shuffleQuestionOptions(question: QuizQuestion): QuizQuestion {
  const entries = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.correctIndex,
  }));
  for (let i = entries.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [entries[i], entries[j]] = [entries[j], entries[i]];
  }
  const newCorrectIndex = entries.findIndex((entry) => entry.isCorrect);
  return {
    ...question,
    options: entries.map((entry) => entry.text) as [
      string,
      string,
      string,
      string,
    ],
    correctIndex: (newCorrectIndex >= 0 ? newCorrectIndex : 0) as
      | 0
      | 1
      | 2
      | 3,
  };
}

export function PlayQuizView({
  quiz,
  dailyStatus,
  isMuted,
  onToggleMute,
  onFinish,
  onExit,
  onShare,
  onPrintWorksheet,
  onPrintKey,
}: PlayQuizViewProps) {
  const [shuffledQuestions] = useState<QuizQuestion[]>(() =>
    quiz.questions.map(shuffleQuestionOptions)
  );
  const [hasStarted, setHasStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(
    shuffledQuestions[0]?.timeLimit ?? 30
  );
  const [records, setRecords] = useState<PlayAnswerRecord[]>([]);
  const questionStartRef = useRef<number>(Date.now());
  const answeredRef = useRef<boolean>(false);

  const currentQuestion = shuffledQuestions[currentIndex];
  const isAnswered = selectedOption !== null || timedOut;
  const totalQuestions = shuffledQuestions.length;

  // Reset per-question timer when advancing
  useEffect(() => {
    if (!hasStarted || !currentQuestion) return;
    answeredRef.current = false;
    setSelectedOption(null);
    setTimedOut(false);
    setTimeLeft(currentQuestion.timeLimit);
    questionStartRef.current = Date.now();
  }, [hasStarted, currentIndex, currentQuestion]);

  // Countdown tick
  useEffect(() => {
    if (!hasStarted || isAnswered || !currentQuestion) return;

    const interval = window.setInterval(() => {
      const elapsedSec = (Date.now() - questionStartRef.current) / 1000;
      const remaining = Math.max(0, currentQuestion.timeLimit - elapsedSec);
      setTimeLeft(remaining);

      if (remaining <= 0 && !answeredRef.current) {
        answeredRef.current = true;
        window.clearInterval(interval);
        setTimedOut(true);
        playWrongSound(isMuted);
        setRecords((prev) => {
          if (prev.some((r) => r.questionId === currentQuestion.id)) {
            return prev;
          }
          return [
            ...prev,
            {
              questionId: currentQuestion.id,
              questionText: currentQuestion.question,
              options: currentQuestion.options,
              selectedIndex: null,
              correctIndex: currentQuestion.correctIndex,
              isCorrect: false,
              timedOut: true,
            },
          ];
        });
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [hasStarted, isAnswered, currentQuestion, isMuted]);

  const handleSelectOption = (optionIndex: number) => {
    if (answeredRef.current || isAnswered || !currentQuestion) return;
    answeredRef.current = true;
    setSelectedOption(optionIndex);
    const isCorrect = optionIndex === currentQuestion.correctIndex;

    if (isCorrect) {
      playCorrectSound(isMuted);
    } else {
      playWrongSound(isMuted);
    }

    setRecords((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        questionText: currentQuestion.question,
        options: currentQuestion.options,
        selectedIndex: optionIndex,
        correctIndex: currentQuestion.correctIndex,
        isCorrect,
        timedOut: false,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < totalQuestions) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      onFinish(records);
    }
  };

  const currentScore = records.filter((r) => r.isCorrect).length;

  // ==================== START SCREEN ====================
  if (!hasStarted) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between no-print">
          <span className="font-display text-xl font-extrabold text-slate-900">
            QuizSun
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-rose-600" aria-hidden="true" />
              ) : (
                <Volume2 className="w-5 h-5 text-blue-600" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={onExit}
              aria-label="Exit quiz to home"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Exit</span>
            </button>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 p-7 sm:p-10 text-center space-y-7 shadow-sm">
            <div className="space-y-2.5">
              <p className="text-sm font-bold text-blue-600 tabular-nums">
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
                className={`font-display text-3xl sm:text-4xl font-extrabold text-slate-900 text-balance ${
                  hasRtlText(quiz.title) ? 'text-right' : ''
                }`}
              >
                {quiz.title}
              </h1>
              {quiz.teacherName && (
                <p className="text-base text-slate-600 font-medium">
                  Created by{' '}
                  <bdi dir={getTextDir(quiz.teacherName)}>
                    {quiz.teacherName}
                  </bdi>
                </p>
              )}
            </div>

            {quiz.isDaily && dailyStatus?.isCompletedToday && (
              <p className="text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 tabular-nums">
                Completed today ({dailyStatus.todayScore ?? 0}/
                {dailyStatus.todayTotal}) · {dailyStatus.streak}-day streak.
                Replaying lets you practice without changing today&apos;s score
                or streak.
              </p>
            )}

            <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-2xl border border-slate-200 p-5">
              <div>
                <p className="text-xs font-bold text-slate-500">
                  Total Questions
                </p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 tabular-nums">
                  {totalQuestions}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500">
                  Answer Choices
                </p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  4 Options
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setHasStarted(true)}
                className="w-full inline-flex items-center justify-center gap-3 px-6 py-4 min-h-[56px] rounded-2xl bg-blue-600 text-white font-display text-xl font-extrabold hover:bg-blue-700 active:scale-[0.98] transition-all shadow-sm cursor-pointer"
              >
                <Play className="w-6 h-6 fill-current" aria-hidden="true" />
                <span>
                  {quiz.isDaily && dailyStatus?.isCompletedToday
                    ? 'Practice Again'
                    : 'Start Quiz'}
                </span>
              </button>

              {!quiz.isDaily && (
                <button
                  type="button"
                  onClick={() => onShare(quiz)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-2xl bg-slate-100 text-slate-700 text-sm font-bold hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                  <span>Share Quiz Link or QR Code</span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onPrintWorksheet(quiz)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 min-h-[44px] rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  <span>Print Worksheet</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPrintKey(quiz)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 min-h-[44px] rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm font-bold hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Key className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  <span>Answer Key</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== QUESTION SCREEN ====================
  if (!currentQuestion) return null;

  const timerPercent = Math.max(
    0,
    Math.min(100, (timeLeft / currentQuestion.timeLimit) * 100)
  );
  const secondsDisplay = Math.ceil(timeLeft);
  const isUrgent = secondsDisplay <= 5 && !isAnswered;
  const userGotItRight =
    selectedOption !== null && selectedOption === currentQuestion.correctIndex;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Minimal Play Top Bar */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 no-print">
        <div className="flex-1 min-w-0">
          <h1
            dir={getTextDir(quiz.title)}
            className={`font-display text-base sm:text-lg font-bold text-slate-900 truncate ${
              hasRtlText(quiz.title) ? 'text-right' : ''
            }`}
          >
            {quiz.title}
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-slate-500 tabular-nums">
            Question {currentIndex + 1} of {totalQuestions}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-900 text-sm font-bold tabular-nums">
            Score: {currentScore}
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5 text-rose-600" aria-hidden="true" />
            ) : (
              <Volume2 className="w-5 h-5 text-blue-600" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onExit}
            aria-label="Exit quiz"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col justify-between gap-6">
        {/* Timer Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm font-bold">
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>Time Left</span>
            </span>
            <span
              className={`font-mono text-base tabular-nums ${
                isUrgent ? 'text-rose-600' : 'text-slate-800'
              }`}
            >
              {secondsDisplay}s
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Question timer"
            aria-valuenow={secondsDisplay}
            aria-valuemin={0}
            aria-valuemax={currentQuestion.timeLimit}
            className="w-full h-3.5 rounded-full bg-slate-200 overflow-hidden"
          >
            <div
              style={{ width: `${timerPercent}%` }}
              className={`h-full rounded-full transition-all duration-100 ${
                isAnswered
                  ? 'bg-slate-400'
                  : isUrgent
                    ? 'bg-rose-600'
                    : 'bg-blue-600'
              }`}
            />
          </div>
        </div>

        {/* Question Card */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <h2
            dir={getTextDir(currentQuestion.question)}
            className={`font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-snug ${
              hasRtlText(currentQuestion.question) ? 'text-right' : ''
            }`}
          >
            {currentQuestion.question}
          </h2>
        </section>

        {/* 4 Big Colourful Answer Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          {currentQuestion.options.map((optionText, idx) => {
            const isCorrectOption = idx === currentQuestion.correctIndex;
            const isSelectedOption = idx === selectedOption;

            let buttonStyle: string = IDLE_BUTTON_THEMES[idx];
            if (isAnswered) {
              if (isCorrectOption) {
                buttonStyle =
                  'bg-emerald-600 text-white border-emerald-700 ring-4 ring-emerald-200';
              } else if (isSelectedOption && !isCorrectOption) {
                buttonStyle =
                  'bg-rose-600 text-white border-rose-700 ring-4 ring-rose-200';
              } else {
                buttonStyle =
                  'bg-slate-200 text-slate-500 border-slate-300 opacity-65';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`min-h-[76px] sm:min-h-[88px] rounded-2xl border-b-4 px-5 py-4 flex items-center gap-4 text-left transition-all ${
                  !isAnswered
                    ? 'cursor-pointer active:translate-y-0.5'
                    : 'cursor-default'
                } ${buttonStyle}`}
              >
                <span className="w-10 h-10 rounded-xl bg-black/15 flex items-center justify-center font-display text-lg font-extrabold shrink-0">
                  {OPTION_LETTERS[idx]}
                </span>
                <span
                  dir={getTextDir(optionText)}
                  className={`flex-1 text-lg sm:text-xl font-bold leading-snug ${
                    hasRtlText(optionText) ? 'text-right' : 'text-left'
                  }`}
                >
                  {optionText}
                </span>
                {isAnswered && isCorrectOption && (
                  <CheckCircle2
                    className="w-7 h-7 shrink-0 text-white"
                    aria-hidden="true"
                  />
                )}
                {isAnswered && isSelectedOption && !isCorrectOption && (
                  <XCircle
                    className="w-7 h-7 shrink-0 text-white"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback & Next Button */}
        <div className="min-h-[84px] flex items-center">
          {isAnswered ? (
            <div
              role="status"
              aria-live="polite"
              className={`w-full rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                userGotItRight
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-3">
                {userGotItRight ? (
                  <CheckCircle2
                    className="w-7 h-7 text-emerald-600 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <XCircle
                    className="w-7 h-7 text-rose-600 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <p className="font-display text-xl font-extrabold">
                    {userGotItRight ? 'Correct!' : 'Oops!'}
                  </p>
                  <p className="text-sm font-medium">
                    {userGotItRight ? (
                      'Great job! Keep going.'
                    ) : (
                      <>
                        {timedOut ? "Time's up! " : ''}
                        The right answer is{' '}
                        {OPTION_LETTERS[currentQuestion.correctIndex]}:{' '}
                        <bdi
                          dir={getTextDir(
                            currentQuestion.options[currentQuestion.correctIndex]
                          )}
                        >
                          {currentQuestion.options[currentQuestion.correctIndex]}
                        </bdi>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-slate-900 text-white text-base font-bold hover:bg-slate-800 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>
                  {currentIndex + 1 < totalQuestions
                    ? 'Next Question'
                    : 'See Results'}
                </span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <p className="w-full text-center text-sm font-medium text-slate-500">
              Tap one of the 4 colorful answer buttons above.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
