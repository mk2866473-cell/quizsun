import { PlayAnswerRecord, Quiz, QuizQuestion } from '../types/quiz';

export const DAILY_QUIZ_STORAGE_KEY = 'quizsun_daily_quiz_v1';
export const DAILY_QUIZ_QUESTION_COUNT = 10;

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface DailyCompletionRecord {
  dateKey: string;
  score: number;
  total: number;
  completedAt: number;
  records?: PlayAnswerRecord[];
}

export interface DailyQuizState {
  streak: number;
  lastCompletedDate: string | null;
  lastCompletion: DailyCompletionRecord | null;
}

export interface DailyQuizStatus {
  dateKey: string;
  isCompletedToday: boolean;
  todayScore: number | null;
  todayTotal: number;
  todayRecords: PlayAnswerRecord[] | null;
  streak: number;
}

export interface RecordDailyResult {
  status: DailyQuizStatus;
  wasReplay: boolean;
  recordedScore: number;
  recordedTotal: number;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !DATE_KEY_PATTERN.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  if (!isValidDateKey(dateKey)) {
    return getLocalDateKey();
  }
  const [y, m, d] = dateKey.split('-').map(Number);
  const shifted = new Date(y, m - 1, d + deltaDays);
  return getLocalDateKey(shifted);
}

export function formatDailyDate(dateKey: string): string {
  if (!isValidDateKey(dateKey)) return dateKey;
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatShortDailyDate(dateKey: string): string {
  if (!isValidDateKey(dateKey)) return dateKey;
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

// FNV-1a 32-bit hash to turn a YYYY-MM-DD seed string into a uint32 seed
function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

// Mulberry32 deterministic PRNG
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDailyQuiz(
  readyQuizzes: Quiz[],
  dateKey: string = getLocalDateKey()
): Quiz {
  const safeDateKey = isValidDateKey(dateKey) ? dateKey : getLocalDateKey();
  const seenIds = new Set<string>();
  const seenTexts = new Set<string>();
  const pool: QuizQuestion[] = [];

  for (const quiz of readyQuizzes) {
    for (const item of quiz.questions) {
      const normalizedText = item.question.trim().toLowerCase();
      if (seenIds.has(item.id) || seenTexts.has(normalizedText)) {
        continue;
      }
      seenIds.add(item.id);
      seenTexts.add(normalizedText);
      pool.push(item);
    }
  }

  const count = Math.min(DAILY_QUIZ_QUESTION_COUNT, pool.length);
  const rng = createSeededRandom(hashString(`quizsun-daily:${safeDateKey}`));

  // Partial Fisher-Yates shuffle for deterministic, duplicate-free selection
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(rng() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const selectedQuestions = pool.slice(0, count);

  return {
    id: `daily-${safeDateKey}`,
    title: `Daily Quiz · ${formatShortDailyDate(safeDateKey)}`,
    grade: 4,
    subject: 'General Knowledge',
    questions: selectedQuestions,
    isBuiltIn: false,
    isDaily: true,
    dailyDateKey: safeDateKey,
  };
}

function isValidPlayAnswerRecord(value: unknown): value is PlayAnswerRecord {
  if (!value || typeof value !== 'object') return false;
  const r = value as PlayAnswerRecord;
  return (
    typeof r.questionId === 'string' &&
    typeof r.questionText === 'string' &&
    Array.isArray(r.options) &&
    r.options.length === 4 &&
    r.options.every((o) => typeof o === 'string') &&
    (r.selectedIndex === null ||
      (Number.isInteger(r.selectedIndex) &&
        r.selectedIndex >= 0 &&
        r.selectedIndex <= 3)) &&
    [0, 1, 2, 3].includes(r.correctIndex) &&
    typeof r.isCorrect === 'boolean' &&
    typeof r.timedOut === 'boolean'
  );
}

function sanitizeCompletionRecord(value: unknown): DailyCompletionRecord | null {
  if (!value || typeof value !== 'object') return null;
  const rec = value as Partial<DailyCompletionRecord>;
  if (!isValidDateKey(rec.dateKey)) return null;
  if (
    typeof rec.total !== 'number' ||
    !Number.isInteger(rec.total) ||
    rec.total <= 0
  ) {
    return null;
  }
  if (
    typeof rec.score !== 'number' ||
    !Number.isInteger(rec.score) ||
    rec.score < 0 ||
    rec.score > rec.total
  ) {
    return null;
  }
  const completedAt =
    typeof rec.completedAt === 'number' && Number.isFinite(rec.completedAt)
      ? rec.completedAt
      : Date.now();

  const records = Array.isArray(rec.records)
    ? rec.records.filter(isValidPlayAnswerRecord)
    : undefined;

  return {
    dateKey: rec.dateKey,
    score: rec.score,
    total: rec.total,
    completedAt,
    ...(records && records.length === rec.total ? { records } : {}),
  };
}

export function loadDailyQuizState(): DailyQuizState {
  const empty: DailyQuizState = {
    streak: 0,
    lastCompletedDate: null,
    lastCompletion: null,
  };

  try {
    const raw = window.localStorage.getItem(DAILY_QUIZ_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<DailyQuizState> | null;
    if (!parsed || typeof parsed !== 'object') return empty;

    const lastCompletedDate = isValidDateKey(parsed.lastCompletedDate)
      ? parsed.lastCompletedDate
      : null;
    const streak =
      typeof parsed.streak === 'number' &&
      Number.isInteger(parsed.streak) &&
      parsed.streak >= 0
        ? parsed.streak
        : 0;
    const lastCompletion = sanitizeCompletionRecord(parsed.lastCompletion);

    if (!lastCompletedDate) {
      return empty;
    }

    return {
      streak: streak > 0 ? streak : 1,
      lastCompletedDate,
      lastCompletion:
        lastCompletion && lastCompletion.dateKey === lastCompletedDate
          ? lastCompletion
          : null,
    };
  } catch {
    return empty;
  }
}

function saveDailyQuizState(state: DailyQuizState): void {
  try {
    window.localStorage.setItem(DAILY_QUIZ_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}

export function getDailyQuizStatus(
  dateKey: string = getLocalDateKey()
): DailyQuizStatus {
  const todayKey = isValidDateKey(dateKey) ? dateKey : getLocalDateKey();
  const state = loadDailyQuizState();
  const yesterdayKey = shiftDateKey(todayKey, -1);

  if (state.lastCompletedDate === todayKey) {
    const completion =
      state.lastCompletion?.dateKey === todayKey ? state.lastCompletion : null;
    return {
      dateKey: todayKey,
      isCompletedToday: true,
      todayScore: completion ? completion.score : 0,
      todayTotal: completion ? completion.total : DAILY_QUIZ_QUESTION_COUNT,
      todayRecords: completion?.records ?? null,
      streak: Math.max(1, state.streak),
    };
  }

  if (state.lastCompletedDate === yesterdayKey) {
    return {
      dateKey: todayKey,
      isCompletedToday: false,
      todayScore: null,
      todayTotal: DAILY_QUIZ_QUESTION_COUNT,
      todayRecords: null,
      streak: Math.max(1, state.streak),
    };
  }

  return {
    dateKey: todayKey,
    isCompletedToday: false,
    todayScore: null,
    todayTotal: DAILY_QUIZ_QUESTION_COUNT,
    todayRecords: null,
    streak: 0,
  };
}

export function recordDailyQuizCompletion(
  quizDateKey: string,
  score: number,
  total: number,
  records?: PlayAnswerRecord[]
): RecordDailyResult {
  const todayKey = getLocalDateKey();
  const targetDateKey = isValidDateKey(quizDateKey) ? quizDateKey : todayKey;
  const safeTotal = Math.max(1, Math.floor(total));
  const safeScore = Math.max(0, Math.min(safeTotal, Math.floor(score)));
  const state = loadDailyQuizState();

  // Already completed today: replay must not alter today's recorded score or streak
  if (state.lastCompletedDate === todayKey) {
    const status = getDailyQuizStatus(todayKey);
    return {
      status,
      wasReplay: true,
      recordedScore: status.todayScore ?? safeScore,
      recordedTotal: status.todayTotal,
    };
  }

  const yesterdayKey = shiftDateKey(todayKey, -1);
  // Ignore completions from dates older than yesterday or already recorded dates
  if (
    (targetDateKey !== todayKey && targetDateKey !== yesterdayKey) ||
    state.lastCompletedDate === targetDateKey
  ) {
    const status = getDailyQuizStatus(todayKey);
    return {
      status,
      wasReplay: true,
      recordedScore: status.todayScore ?? safeScore,
      recordedTotal: status.todayTotal,
    };
  }

  // Note: If someone started yesterday's quiz at 11:59 PM and finished at 12:01 AM,
  // targetDateKey is yesterdayKey and state.lastCompletedDate is strictly older (or null).
  if (
    targetDateKey === yesterdayKey &&
    state.lastCompletedDate !== null &&
    state.lastCompletedDate > yesterdayKey
  ) {
    const status = getDailyQuizStatus(todayKey);
    return {
      status,
      wasReplay: true,
      recordedScore: status.todayScore ?? safeScore,
      recordedTotal: status.todayTotal,
    };
  }

  const prevRequiredDate = shiftDateKey(targetDateKey, -1);
  const nextStreak =
    state.lastCompletedDate === prevRequiredDate
      ? Math.max(1, state.streak) + 1
      : 1;

  const validRecords = Array.isArray(records)
    ? records.filter(isValidPlayAnswerRecord)
    : undefined;

  const nextState: DailyQuizState = {
    streak: nextStreak,
    lastCompletedDate: targetDateKey,
    lastCompletion: {
      dateKey: targetDateKey,
      score: safeScore,
      total: safeTotal,
      completedAt: Date.now(),
      ...(validRecords && validRecords.length === safeTotal
        ? { records: validRecords }
        : {}),
    },
  };

  saveDailyQuizState(nextState);
  const status = getDailyQuizStatus(todayKey);

  return {
    status,
    wasReplay: false,
    recordedScore: safeScore,
    recordedTotal: safeTotal,
  };
}
