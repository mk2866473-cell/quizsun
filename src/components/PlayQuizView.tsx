import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Key,
  Play,
  Share2,
  User,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import {
  PlayAnswerRecord,
  PlaySessionMeta,
  Quiz,
  QuizQuestion,
} from '../types/quiz';
import { DailyQuizStatus } from '../utils/dailyQuiz';
import { getTextDir, hasRtlText } from '../utils/rtl';
import {
  playCorrectSound,
  playWrongSound,
} from '../utils/soundEffects';
import { loadStudentProfile, saveStudentProfile } from '../utils/teacherResults';

interface PlayQuizViewProps {
  quiz: Quiz;
  isSharedLink?: boolean;
  dailyStatus?: DailyQuizStatus;
  isMuted: boolean;
  onToggleMute: () => void;
  onFinish: (records: PlayAnswerRecord[], meta: PlaySessionMeta) => void;
  onExit: () => void;
  onShare: (quiz: Quiz) => void;
  onPrintWorksheet: (quiz: Quiz) => void;
  onPrintKey: (quiz: Quiz) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const IDLE_BUTTON_THEMES = [
  'bg-sky-700 hover:bg-sky-800 text-white border-sky-800',
  'bg-amber-400 hover:bg-amber-500 text-slate-950 border-amber-500',
  'bg-violet-600 hover:bg-violet-700 text-white border-violet-700',
  'bg-teal-700 hover:bg-teal-800 text-white border-teal-800',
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
  isSharedLink = false,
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
  const [initialProfile] = useState(() => loadStudentProfile());
  const [studentName, setStudentName] = useState(() => initialProfile.name);
  const [studentClass, setStudentClass] = useState(
    () =>
      initialProfile.studentClass ||
      (quiz.isDaily ? '' : `Class ${quiz.grade}`)
  );
  const [skippedStudentInfo, setSkippedStudentInfo] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [hasStarted, setHasStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(
    shuffledQuestions[0]?.timeLimit ?? 30
  );
  const [records, setRecords] = useState<PlayAnswerRecord[]>([]);
  const quizStartRef = useRef<number>(Date.now());
  const questionStartRef = useRef<number>(Date.now());
  const answeredRef = useRef<boolean>(false);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const selectOptionRef = useRef<(idx: number) => void>(() => {});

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

  const handleStartQuiz = () => {
    if (isSharedLink && !quiz.isDaily) {
      const trimmedName = studentName.trim();
      const trimmedClass = studentClass.trim() || `Class ${quiz.grade}`;
      if (!trimmedName) {
        setNameError(
          'Please enter your name for your teacher result, or tap Skip & Play Casually below.'
        );
        nameInputRef.current?.focus();
        return;
      }
      saveStudentProfile({ name: trimmedName, studentClass: trimmedClass });
      setSkippedStudentInfo(false);
      setNameError(null);
    } else {
      setSkippedStudentInfo(false);
      setNameError(null);
    }
    quizStartRef.current = Date.now();
    setHasStarted(true);
  };

  const handleSkipAndPlay = () => {
    setNameError(null);
    setSkippedStudentInfo(true);
    quizStartRef.current = Date.now();
    setHasStarted(true);
  };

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

  selectOptionRef.current = handleSelectOption;

  // Keyboard shortcuts (1-4 / A-D to choose an option, Arrow keys to move between options)
  useEffect(() => {
    if (!hasStarted || !currentQuestion) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (!isAnswered) {
        const keyLower = e.key.toLowerCase();
        const keyToIndex: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
        };
        if (keyLower in keyToIndex) {
          e.preventDefault();
          selectOptionRef.current(keyToIndex[keyLower]);
          return;
        }

        const activeOptIdx = optionRefs.current.findIndex(
          (el) => el === document.activeElement
        );
        if (activeOptIdx !== -1) {
          let nextOptIdx: number | null = null;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            nextOptIdx = (activeOptIdx + 1) % 4;
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            nextOptIdx = (activeOptIdx + 3) % 4;
          }
          if (nextOptIdx !== null) {
            e.preventDefault();
            optionRefs.current[nextOptIdx]?.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasStarted, isAnswered, currentQuestion]);

  // Prevent focus loss when option buttons become disabled upon answering
  useEffect(() => {
    if (!hasStarted || !isAnswered) return;
    const active = document.activeElement;
    if (
      active &&
      optionRefs.current.some((el) => el === active)
    ) {
      window.requestAnimationFrame(() => {
        nextButtonRef.current?.focus({ preventScroll: true });
      });
    }
  }, [hasStarted, isAnswered]);

  const handleNext = () => {
    if (currentIndex + 1 < totalQuestions) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      const timeTakenSec = Math.max(
        1,
        Math.round((Date.now() - quizStartRef.current) / 1000)
      );
      const effectiveName = skippedStudentInfo
        ? ''
        : studentName.trim();
      const effectiveClass = skippedStudentInfo
        ? ''
        : studentClass.trim() || (quiz.isDaily ? '' : `Class ${quiz.grade}`);

      onFinish(records, {
        timeTakenSec,
        studentName: effectiveName,
        studentClass: effectiveClass,
        skippedStudentInfo,
      });
    }
  };

  const currentScore = records.filter((r) => r.isCorrect).length;

  // ==================== START SCREEN ====================
  if (!hasStarted) {
    const showSharedStudentPrompt = isSharedLink && !quiz.isDaily;
    const hasRememberedProfile = Boolean(initialProfile.name.trim());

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
          <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 p-7 sm:p-10 text-center space-y-6 shadow-sm">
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

            {showSharedStudentPrompt && (
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 sm:p-5 text-left space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <User className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                    <span>Student Details</span>
                  </div>
                  {hasRememberedProfile && (
                    <span className="text-xs font-semibold text-emerald-700">
                      Remembered on this device
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="student-name-input"
                      className="block text-xs font-bold text-slate-700"
                    >
                      Your Name
                    </label>
                    <input
                      ref={nameInputRef}
                      id="student-name-input"
                      type="text"
                      value={studentName}
                      onChange={(e) => {
                        setStudentName(e.target.value);
                        if (nameError) setNameError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleStartQuiz();
                        }
                      }}
                      dir={getTextDir(studentName)}
                      placeholder="e.g. Ayesha Khan"
                      maxLength={80}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="student-class-input"
                      className="block text-xs font-bold text-slate-700"
                    >
                      Class / Section
                    </label>
                    <input
                      id="student-class-input"
                      type="text"
                      value={studentClass}
                      onChange={(e) => setStudentClass(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleStartQuiz();
                        }
                      }}
                      dir={getTextDir(studentClass)}
                      placeholder={`e.g. Class ${quiz.grade}A`}
                      maxLength={40}
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
                    />
                  </div>
                </div>

                {nameError && (
                  <p
                    role="alert"
                    className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
                  >
                    {nameError}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleStartQuiz}
                className="w-full inline-flex items-center justify-center gap-3 px-6 py-4 min-h-[56px] rounded-2xl bg-blue-600 text-white font-display text-xl font-extrabold hover:bg-blue-700 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all shadow-sm cursor-pointer"
              >
                <Play className="w-6 h-6 fill-current" aria-hidden="true" />
                <span>
                  {quiz.isDaily && dailyStatus?.isCompletedToday
                    ? 'Practice Again'
                    : 'Start Quiz'}
                </span>
              </button>

              {showSharedStudentPrompt && (
                <button
                  type="button"
                  onClick={handleSkipAndPlay}
                  className="w-full inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-2xl text-sm font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  Skip &amp; Play Casually
                </button>
              )}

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
            {!skippedStudentInfo && studentName.trim() && (
              <>
                {' '}
                <span aria-hidden="true">·</span>{' '}
                <bdi dir={getTextDir(studentName)}>{studentName.trim()}</bdi>
              </>
            )}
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
              className={`h-full rounded-full transition-all duration-100 motion-reduce:transition-none ${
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
        <div
          role="group"
          aria-label="Answer options"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4"
        >
          {currentQuestion.options.map((optionText, idx) => {
            const isCorrectOption = idx === currentQuestion.correctIndex;
            const isSelectedOption = idx === selectedOption;

            let buttonStyle: string = IDLE_BUTTON_THEMES[idx];
            if (isAnswered) {
              if (isCorrectOption) {
                buttonStyle =
                  'bg-emerald-700 text-white border-emerald-800 ring-4 ring-emerald-200';
              } else if (isSelectedOption && !isCorrectOption) {
                buttonStyle =
                  'bg-rose-600 text-white border-rose-700 ring-4 ring-rose-200';
              } else {
                buttonStyle =
                  'bg-slate-200 text-slate-700 border-slate-300 opacity-75';
              }
            }

            return (
              <button
                key={idx}
                ref={(el) => {
                  optionRefs.current[idx] = el;
                }}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(idx)}
                aria-label={`Option ${OPTION_LETTERS[idx]}: ${optionText}`}
                className={`min-h-[76px] sm:min-h-[88px] rounded-2xl border-b-4 px-5 py-4 flex items-center gap-4 text-left transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-900 focus-visible:ring-offset-2 ${
                  !isAnswered
                    ? 'cursor-pointer active:translate-y-0.5 motion-reduce:active:translate-y-0'
                    : 'cursor-default'
                } ${buttonStyle}`}
              >
                <span
                  aria-hidden="true"
                  className="w-10 h-10 rounded-xl bg-black/15 flex items-center justify-center font-display text-lg font-extrabold shrink-0"
                >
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
                ref={nextButtonRef}
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-slate-900 text-white text-base font-bold hover:bg-slate-800 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all cursor-pointer whitespace-nowrap shrink-0"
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
            <p className="w-full text-center text-sm font-medium text-slate-600">
              Tap one of the 4 colorful answer buttons above, or press keys A–D / 1–4.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
