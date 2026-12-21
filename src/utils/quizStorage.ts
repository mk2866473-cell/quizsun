import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from 'lz-string';
import {
  Grade,
  GRADES,
  QuestionTimeLimit,
  Quiz,
  QuizQuestion,
  Subject,
  SUBJECTS,
} from '../types/quiz';

const STORAGE_KEY = 'quizpop_my_quizzes_v1';

interface CompactQuizPayload {
  t: string; // title
  tn?: string; // teacherName
  g: Grade; // grade
  s: Subject; // subject
  q: Array<[string, [string, string, string, string], 0 | 1 | 2 | 3, QuestionTimeLimit]>;
}

export function loadMyQuizzes(): Quiz[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidQuiz);
  } catch {
    return [];
  }
}

export function saveMyQuizzes(quizzes: Quiz[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(quizzes));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function upsertMyQuiz(quiz: Quiz): Quiz[] {
  const existing = loadMyQuizzes();
  const idx = existing.findIndex((item) => item.id === quiz.id);
  const nextQuiz: Quiz = {
    ...quiz,
    isBuiltIn: false,
    createdAt: quiz.createdAt ?? Date.now(),
  };

  const updated =
    idx >= 0
      ? existing.map((item, i) => (i === idx ? nextQuiz : item))
      : [nextQuiz, ...existing];

  saveMyQuizzes(updated);
  return updated;
}

export function deleteMyQuiz(quizId: string): Quiz[] {
  const existing = loadMyQuizzes();
  const updated = existing.filter((item) => item.id !== quizId);
  saveMyQuizzes(updated);
  return updated;
}

export function buildShareUrl(quiz: Quiz): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  if (quiz.isBuiltIn) {
    return `${base}#lib=${encodeURIComponent(quiz.id)}`;
  }

  const payload: CompactQuizPayload = {
    t: quiz.title,
    ...(quiz.teacherName ? { tn: quiz.teacherName } : {}),
    g: quiz.grade,
    s: quiz.subject,
    q: quiz.questions.map((item) => [
      item.question,
      item.options,
      item.correctIndex,
      item.timeLimit,
    ]),
  };

  const encoded = compressToEncodedURIComponent(JSON.stringify(payload));
  return `${base}#quiz=${encoded}`;
}

export function parseQuizFromHash(
  hash: string,
  builtInQuizzes: Quiz[]
): Quiz | null {
  if (!hash || hash.length < 2) return null;
  const cleanHash = hash.startsWith('#') ? hash.slice(1) : hash;

  if (cleanHash.startsWith('lib=')) {
    try {
      const id = decodeURIComponent(cleanHash.slice(4));
      return builtInQuizzes.find((q) => q.id === id) ?? null;
    } catch {
      return null;
    }
  }

  if (cleanHash.startsWith('quiz=')) {
    const encoded = cleanHash.slice(5);
    try {
      const json = decompressFromEncodedURIComponent(encoded);
      if (!json) return null;
      const parsed = JSON.parse(json) as CompactQuizPayload;
      if (
        !parsed ||
        typeof parsed.t !== 'string' ||
        !parsed.t.trim() ||
        !GRADES.includes(parsed.g) ||
        !SUBJECTS.includes(parsed.s) ||
        !Array.isArray(parsed.q) ||
        parsed.q.length === 0
      ) {
        return null;
      }

      const questions: QuizQuestion[] = [];
      for (let i = 0; i < parsed.q.length; i++) {
        const row = parsed.q[i];
        if (
          !Array.isArray(row) ||
          typeof row[0] !== 'string' ||
          !row[0].trim() ||
          !Array.isArray(row[1]) ||
          row[1].length !== 4 ||
          row[1].some((opt) => typeof opt !== 'string' || !opt.trim()) ||
          ![0, 1, 2, 3].includes(row[2]) ||
          ![15, 30, 60].includes(row[3])
        ) {
          return null;
        }
        questions.push({
          id: `shared-q-${i + 1}`,
          question: row[0].trim(),
          options: [
            row[1][0].trim(),
            row[1][1].trim(),
            row[1][2].trim(),
            row[1][3].trim(),
          ],
          correctIndex: row[2],
          timeLimit: row[3],
        });
      }

      return {
        id: `shared-${Date.now()}`,
        title: parsed.t.trim(),
        teacherName:
          typeof parsed.tn === 'string' && parsed.tn.trim()
            ? parsed.tn.trim()
            : undefined,
        grade: parsed.g,
        subject: parsed.s,
        questions,
        isBuiltIn: false,
      };
    } catch {
      return null;
    }
  }

  return null;
}

function isValidQuiz(value: unknown): value is Quiz {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Quiz;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    GRADES.includes(candidate.grade) &&
    SUBJECTS.includes(candidate.subject) &&
    Array.isArray(candidate.questions) &&
    candidate.questions.length > 0
  );
}
