import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Flame,
  Home,
  Link2,
  Pencil,
  PlusCircle,
  Printer,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { PlayAnswerRecord, PlaySessionMeta, Quiz } from '../types/quiz';
import { getTextDir, hasRtlText } from '../utils/rtl';
import { playCelebrationSound } from '../utils/soundEffects';
import {
  buildResultShareUrl,
  encodeStudentResultCode,
  formatResultDate,
  formatTimeTaken,
  loadStudentProfile,
  saveStudentProfile,
} from '../utils/teacherResults';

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
  playMeta?: PlaySessionMeta | null;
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
  playMeta,
  dailyResultInfo,
  isMuted,
  onToggleMute,
  onPlayAgain,
  onCreateOwnQuiz,
  onBackHome,
}: ResultViewProps) {
  const celebratedRef = useRef(false);
  const [completedAtIso] = useState(() => new Date().toISOString());

  const [savedProfile] = useState(() => loadStudentProfile());
  const [studentName, setStudentName] = useState(() => {
    if (playMeta?.skippedStudentInfo) return '';
    return playMeta?.studentName || savedProfile.name || '';
  });
  const [studentClass, setStudentClass] = useState(() => {
    if (playMeta?.skippedStudentInfo) {
      return savedProfile.studentClass || (quiz.isDaily ? '' : `Class ${quiz.grade}`);
    }
    return (
      playMeta?.studentClass ||
      savedProfile.studentClass ||
      (quiz.isDaily ? '' : `Class ${quiz.grade}`)
    );
  });
  const [isEditingStudent, setIsEditingStudent] = useState(
    () => !playMeta?.studentName && !savedProfile.name
  );
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const total = quiz.questions.length;
  const score = records.filter((r) => r.isCorrect).length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const timeTakenSec = playMeta?.timeTakenSec ?? 0;

  useEffect(() => {
    if (!celebratedRef.current) {
      celebratedRef.current = true;
      if (percentage >= 40 && !dailyResultInfo?.isViewingSaved) {
        playCelebrationSound(isMuted);
      }
    }
  }, [percentage, isMuted, dailyResultInfo?.isViewingSaved]);

  const effectiveName = studentName.trim() || 'Guest';
  const effectiveClass =
    studentClass.trim() || (quiz.isDaily ? 'Daily' : `Class ${quiz.grade}`);

  const resultCode = useMemo(() => {
    if (quiz.isDaily || records.length === 0) return '';
    return encodeStudentResultCode({
      name: effectiveName,
      studentClass: effectiveClass,
      quizId: quiz.id,
      quizTitle: quiz.title,
      score,
      total,
      percentage,
      timeTakenSec,
      date: completedAtIso,
    });
  }, [
    quiz.isDaily,
    quiz.id,
    quiz.title,
    records.length,
    effectiveName,
    effectiveClass,
    score,
    total,
    percentage,
    timeTakenSec,
    completedAtIso,
  ]);

  const resultShareUrl = useMemo(
    () => (resultCode ? buildResultShareUrl(resultCode) : ''),
    [resultCode]
  );

  useEffect(() => {
    if (!resultShareUrl) {
      setQrDataUrl(null);
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(resultShareUrl, {
      width: 200,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#0F172A', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [resultShareUrl]);

  const handleCopyText = async (text: string, kind: 'code' | 'link') => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
    if (kind === 'code') {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2200);
    } else {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  const handleStudentChange = (nextName: string, nextClass: string) => {
    setStudentName(nextName);
    setStudentClass(nextClass);
    if (nextName.trim()) {
      saveStudentProfile({
        name: nextName,
        studentClass: nextClass || `Class ${quiz.grade}`,
      });
    }
  };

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
                  Daily Challenge <span aria-hidden="true">·</span> Class 1–12 Mix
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
            {!quiz.isDaily && (studentName.trim() || timeTakenSec > 0) && (
              <p className="text-sm font-semibold text-slate-700 tabular-nums pt-0.5">
                {studentName.trim() && (
                  <>
                    Student:{' '}
                    <bdi dir={getTextDir(studentName)}>{studentName.trim()}</bdi>
                    {effectiveClass && (
                      <>
                        {' '}
                        <span aria-hidden="true">·</span>{' '}
                        <bdi dir={getTextDir(effectiveClass)}>
                          {effectiveClass}
                        </bdi>
                      </>
                    )}
                  </>
                )}
                {studentName.trim() && timeTakenSec > 0 && (
                  <>
                    {' '}
                    <span aria-hidden="true">·</span>{' '}
                  </>
                )}
                {timeTakenSec > 0 && (
                  <span>Time: {formatTimeTaken(timeTakenSec)}</span>
                )}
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
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-2xl bg-blue-600 text-white text-base font-bold hover:bg-blue-700 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>{quiz.isDaily ? 'Practice Again' : 'Play Again'}</span>
            </button>

            <button
              type="button"
              onClick={onCreateOwnQuiz}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-2xl bg-amber-400 text-slate-950 text-base font-bold hover:bg-amber-300 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-5 h-5" aria-hidden="true" />
              <span>Create Your Own Quiz</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-2xl bg-slate-100 text-slate-800 text-base font-bold hover:bg-slate-200 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-5 h-5" aria-hidden="true" />
              <span>Print Result</span>
            </button>
          </div>
        </section>

        {/* Share Result with Teacher */}
        {!quiz.isDaily && resultCode && (
          <section
            aria-labelledby="share-teacher-heading"
            className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-sm no-print"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-blue-600 text-sm font-bold">
                  <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Send Result to Teacher</span>
                </div>
                <h2
                  id="share-teacher-heading"
                  className="font-display text-xl font-bold text-slate-900"
                >
                  Copyable Result Code, Link &amp; QR
                </h2>
                <p className="text-sm text-slate-600 tabular-nums">
                  <bdi dir={getTextDir(effectiveName)}>{effectiveName}</bdi>{' '}
                  <span aria-hidden="true">·</span>{' '}
                  <bdi dir={getTextDir(effectiveClass)}>{effectiveClass}</bdi>{' '}
                  <span aria-hidden="true">·</span> {score}/{total} ({percentage}
                  %) <span aria-hidden="true">·</span>{' '}
                  {formatTimeTaken(timeTakenSec)}{' '}
                  <span aria-hidden="true">·</span>{' '}
                  {formatResultDate(completedAtIso)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingStudent((v) => !v)}
                aria-expanded={isEditingStudent}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-slate-100 text-slate-800 text-sm font-bold hover:bg-slate-200 transition-colors motion-reduce:transition-none cursor-pointer self-start sm:self-center shrink-0"
              >
                <Pencil className="w-4 h-4" aria-hidden="true" />
                <span>{isEditingStudent ? 'Done' : 'Edit Name / Class'}</span>
              </button>
            </div>

            {isEditingStudent && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 rounded-2xl border border-slate-200 p-4">
                <div className="space-y-1">
                  <label
                    htmlFor="result-student-name"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Student Name
                  </label>
                  <input
                    id="result-student-name"
                    type="text"
                    value={studentName}
                    onChange={(e) =>
                      handleStudentChange(e.target.value, studentClass)
                    }
                    dir={getTextDir(studentName)}
                    placeholder="Enter your name"
                    maxLength={80}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="result-student-class"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Class / Section
                  </label>
                  <input
                    id="result-student-class"
                    type="text"
                    value={studentClass}
                    onChange={(e) =>
                      handleStudentChange(studentName, e.target.value)
                    }
                    dir={getTextDir(studentClass)}
                    placeholder={`Class ${quiz.grade}`}
                    maxLength={40}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-8 space-y-4">
                {/* Result Code */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="student-result-code"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Result Code (send via WhatsApp, SMS, or Classroom)
                  </label>
                  <div className="flex items-stretch gap-2">
                    <input
                      id="student-result-code"
                      type="text"
                      readOnly
                      value={resultCode}
                      onFocus={(e) => e.target.select()}
                      className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopyText(resultCode, 'code')}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          <span>Copy Code</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Result Link */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="student-result-link"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Direct Result Link (opens in Teacher Results)
                  </label>
                  <div className="flex items-stretch gap-2">
                    <input
                      id="student-result-link"
                      type="text"
                      readOnly
                      value={resultShareUrl}
                      onFocus={(e) => e.target.select()}
                      className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-xs text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopyText(resultShareUrl, 'link')}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="w-4 h-4" aria-hidden="true" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* QR Code */}
              <div className="md:col-span-4 flex flex-col items-center justify-center bg-slate-50 rounded-2xl border border-slate-200 p-4 text-center">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR code for ${effectiveName}'s quiz result`}
                    className="w-36 h-36 rounded-xl bg-white p-1.5 border border-slate-200"
                  />
                ) : (
                  <div className="w-36 h-36 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xs text-slate-500 px-3">
                    Scan or copy the result link
                  </div>
                )}
                <p className="mt-2 text-xs font-semibold text-slate-600">
                  Teacher can scan QR or paste code
                </p>
              </div>
            </div>
          </section>
        )}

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
