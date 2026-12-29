import { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {
  Grade,
  GRADES,
  QuestionTimeLimit,
  Quiz,
  QuizQuestion,
  Subject,
  SUBJECTS,
} from '../types/quiz';
import { getTextDir, hasRtlText } from '../utils/rtl';

interface CreateQuizPageProps {
  editingQuiz?: Quiz | null;
  onSaveQuiz: (quiz: Quiz) => void;
  onCancel: () => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;
const TIME_OPTIONS: QuestionTimeLimit[] = [15, 30, 60];

function createEmptyQuestion(index: number): QuizQuestion {
  return {
    id: `q-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    question: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    timeLimit: 30,
  };
}

export function CreateQuizPage({
  editingQuiz,
  onSaveQuiz,
  onCancel,
}: CreateQuizPageProps) {
  const [title, setTitle] = useState(editingQuiz?.title ?? '');
  const [teacherName, setTeacherName] = useState(
    editingQuiz?.teacherName ?? ''
  );
  const [grade, setGrade] = useState<Grade>(editingQuiz?.grade ?? 3);
  const [subject, setSubject] = useState<Subject>(
    editingQuiz?.subject ?? 'Maths'
  );
  const [questions, setQuestions] = useState<QuizQuestion[]>(
    editingQuiz?.questions?.length
      ? editingQuiz.questions.map((q) => ({
          ...q,
          options: [...q.options] as [string, string, string, string],
        }))
      : [createEmptyQuestion(1)]
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const errorAlertRef = useRef<HTMLDivElement | null>(null);

  const updateQuestionText = (idx: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, question: value } : q))
    );
    if (errorMessage) setErrorMessage(null);
  };

  const updateOptionText = (
    qIdx: number,
    optIdx: 0 | 1 | 2 | 3,
    value: string
  ) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const nextOptions = [...q.options] as [string, string, string, string];
        nextOptions[optIdx] = value;
        return { ...q, options: nextOptions };
      })
    );
    if (errorMessage) setErrorMessage(null);
  };

  const updateCorrectIndex = (qIdx: number, correctIndex: 0 | 1 | 2 | 3) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === qIdx ? { ...q, correctIndex } : q))
    );
    if (errorMessage) setErrorMessage(null);
  };

  const updateTimeLimit = (qIdx: number, timeLimit: QuestionTimeLimit) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === qIdx ? { ...q, timeLimit } : q))
    );
    if (errorMessage) setErrorMessage(null);
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, createEmptyQuestion(prev.length + 1)]);
    if (errorMessage) setErrorMessage(null);
  };

  const removeQuestion = (idx: number) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
    if (errorMessage) setErrorMessage(null);
  };

  const showValidationError = (msg: string) => {
    setErrorMessage(msg);
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.requestAnimationFrame(() => {
      errorAlertRef.current?.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'center',
      });
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      showValidationError('Please enter a quiz name before saving.');
      return;
    }

    if (questions.length === 0) {
      showValidationError('Please add at least one question.');
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      const item = questions[i];
      if (!item.question.trim()) {
        showValidationError(
          `Please write the question text for Question ${i + 1}.`
        );
        return;
      }
      for (let j = 0; j < 4; j++) {
        if (!item.options[j].trim()) {
          showValidationError(
            `Please fill in Option ${OPTION_LABELS[j]} for Question ${i + 1}.`
          );
          return;
        }
      }
      if (![0, 1, 2, 3].includes(item.correctIndex)) {
        showValidationError(
          `Please mark a correct answer for Question ${i + 1}.`
        );
        return;
      }
    }

    const sanitizedQuestions: QuizQuestion[] = questions.map((item) => ({
      ...item,
      question: item.question.trim(),
      options: [
        item.options[0].trim(),
        item.options[1].trim(),
        item.options[2].trim(),
        item.options[3].trim(),
      ],
    }));

    const quizToSave: Quiz = {
      id: editingQuiz?.id ?? `custom-${Date.now()}`,
      title: trimmedTitle,
      teacherName: teacherName.trim() || undefined,
      grade,
      subject,
      questions: sanitizedQuestions,
      isBuiltIn: false,
      createdAt: editingQuiz?.createdAt ?? Date.now(),
    };

    onSaveQuiz(quizToSave);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 pb-28 md:pb-16">
      <div className="mb-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Back to previous page"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 min-h-[44px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8" noValidate>
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {editingQuiz ? 'Edit Quiz' : 'Create a New Quiz'}
            </h1>
            <p className="text-slate-600 mt-1 text-base">
              Saves automatically in your browser. Share with students using a
              link, QR code, or WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label
                htmlFor="quiz-title"
                className="block text-sm font-bold text-slate-800 mb-2"
              >
                Quiz Name <span className="text-rose-600">*</span>
              </label>
              <input
                id="quiz-title"
                type="text"
                dir={getTextDir(title)}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="e.g., Fractions & Decimals Practice"
                className={`w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-base font-medium placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                  hasRtlText(title) ? 'text-right' : ''
                }`}
              />
            </div>

            <div>
              <label
                htmlFor="teacher-name"
                className="block text-sm font-bold text-slate-800 mb-2"
              >
                Teacher Name (Optional)
              </label>
              <input
                id="teacher-name"
                type="text"
                dir={getTextDir(teacherName)}
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                placeholder="e.g., Ms. Sharma"
                className={`w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-base placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                  hasRtlText(teacherName) ? 'text-right' : ''
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="quiz-grade"
                  className="block text-sm font-bold text-slate-800 mb-2"
                >
                  Grade
                </label>
                <select
                  id="quiz-grade"
                  value={grade}
                  onChange={(e) => setGrade(Number(e.target.value) as Grade)}
                  className="w-full min-h-[48px] px-3.5 py-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-base font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      Class {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="quiz-subject"
                  className="block text-sm font-bold text-slate-800 mb-2"
                >
                  Subject
                </label>
                <select
                  id="quiz-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as Subject)}
                  className="w-full min-h-[48px] px-3.5 py-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-base font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
              Questions ({questions.length})
            </h2>
          </div>

          {questions.map((item, qIdx) => (
            <section
              key={item.id}
              aria-label={`Question ${qIdx + 1}`}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 space-y-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <h3 className="font-display text-lg font-bold text-slate-900 tabular-nums">
                  Question {qIdx + 1}
                </h3>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <Clock
                      className="w-4 h-4 text-slate-500"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-slate-600 mr-1">
                      Time:
                    </span>
                    <div
                      role="group"
                      aria-label={`Time limit for question ${qIdx + 1}`}
                      className="inline-flex rounded-xl bg-slate-100 p-1"
                    >
                      {TIME_OPTIONS.map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => updateTimeLimit(qIdx, sec)}
                          aria-pressed={item.timeLimit === sec}
                          className={`px-2.5 py-1.5 min-h-[34px] rounded-lg text-xs font-bold transition-colors motion-reduce:transition-none cursor-pointer tabular-nums whitespace-nowrap ${
                            item.timeLimit === sec
                              ? 'bg-blue-600 text-white shadow-sm'
                              : 'text-slate-700 hover:text-slate-900'
                          }`}
                        >
                          {sec}s
                        </button>
                      ))}
                    </div>
                  </div>

                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(qIdx)}
                      aria-label={`Remove question ${qIdx + 1}`}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor={`question-text-${qIdx}`}
                  className="block text-sm font-bold text-slate-800 mb-2"
                >
                  Question Prompt
                </label>
                <input
                  id={`question-text-${qIdx}`}
                  type="text"
                  dir={getTextDir(item.question)}
                  value={item.question}
                  onChange={(e) => updateQuestionText(qIdx, e.target.value)}
                  placeholder="Type your question here..."
                  className={`w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-base font-medium placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                    hasRtlText(item.question) ? 'text-right' : ''
                  }`}
                />
              </div>

              <div className="space-y-2.5">
                <p className="text-sm font-bold text-slate-800">
                  Answer Options (select the correct answer)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {([0, 1, 2, 3] as const).map((optIdx) => {
                    const isCorrect = item.correctIndex === optIdx;
                    return (
                      <div
                        key={optIdx}
                        className={`rounded-2xl border p-3 flex items-center gap-2.5 transition-colors ${
                          isCorrect
                            ? 'border-emerald-500 bg-emerald-50/70'
                            : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => updateCorrectIndex(qIdx, optIdx)}
                          aria-pressed={isCorrect}
                          aria-label={`Mark Option ${OPTION_LABELS[optIdx]} as correct answer`}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-extrabold shrink-0 transition-colors motion-reduce:transition-none cursor-pointer ${
                            isCorrect
                              ? 'bg-emerald-700 text-white'
                              : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {isCorrect ? (
                            <Check className="w-5 h-5" aria-hidden="true" />
                          ) : (
                            OPTION_LABELS[optIdx]
                          )}
                        </button>
                        <input
                          type="text"
                          dir={getTextDir(item.options[optIdx])}
                          value={item.options[optIdx]}
                          onChange={(e) =>
                            updateOptionText(qIdx, optIdx, e.target.value)
                          }
                          placeholder={`Option ${OPTION_LABELS[optIdx]}`}
                          aria-label={`Question ${qIdx + 1} Option ${
                            OPTION_LABELS[optIdx]
                          }`}
                          className={`flex-1 min-w-0 bg-transparent px-1 py-1.5 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                            hasRtlText(item.options[optIdx]) ? 'text-right' : ''
                          }`}
                        />
                        {isCorrect && (
                          <span className="text-xs font-bold text-emerald-700 shrink-0 pr-1">
                            Correct
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          ))}

          <button
            type="button"
            onClick={addQuestion}
            className="w-full min-h-[52px] rounded-2xl border-2 border-dashed border-slate-300 bg-white text-slate-700 font-bold text-base hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50/40 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            <span>Add Another Question</span>
          </button>
        </div>

        {errorMessage && (
          <div
            ref={errorAlertRef}
            role="alert"
            className="rounded-2xl border border-rose-300 bg-rose-50 px-5 py-4 flex items-center gap-3 text-rose-800 text-sm font-semibold"
          >
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Save Bar */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3.5 min-h-[48px] rounded-2xl bg-slate-200 text-slate-800 text-base font-bold hover:bg-slate-300 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] rounded-2xl bg-blue-600 text-white text-base font-bold hover:bg-blue-700 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all shadow-sm cursor-pointer"
          >
            <Save className="w-5 h-5" aria-hidden="true" />
            <span>Save to My Quizzes</span>
          </button>
        </div>
      </form>
    </div>
  );
}
