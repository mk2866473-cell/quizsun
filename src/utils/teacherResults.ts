import { StudentProfile, StudentResultEntry } from '../types/quiz';

const STUDENT_PROFILE_KEY = 'quizsun_student_profile_v1';
const TEACHER_RESULTS_KEY = 'quizsun_teacher_results_v1';
const RESULT_CODE_PREFIX = 'QS1.';

interface EncodedResultPayload {
  v: 1;
  n: string; // Student name
  c: string; // Class / Grade
  qi: string; // Quiz ID
  qt: string; // Quiz title
  sc: number; // Score
  to: number; // Total questions
  p: number; // Percentage
  t: number; // Time taken in seconds
  d: string; // ISO date string
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlToBytes(base64Url: string): Uint8Array {
  const normalized = base64Url
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .replace(/\s+/g, '');
  const padLength = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(padLength);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function encodeUtf8Base64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  return bytesToBase64Url(bytes);
}

function decodeUtf8Base64Url(encoded: string): string {
  const bytes = base64UrlToBytes(encoded);
  return new TextDecoder().decode(bytes);
}

function computeResultId(payload: {
  name: string;
  studentClass: string;
  quizId: string;
  quizTitle: string;
  score: number;
  total: number;
  percentage: number;
  timeTakenSec: number;
  date: string;
}): string {
  const raw = [
    payload.name.trim(),
    payload.studentClass.trim(),
    payload.quizId.trim(),
    payload.quizTitle.trim(),
    payload.score,
    payload.total,
    payload.percentage,
    payload.timeTakenSec,
    payload.date.trim(),
  ].join('|');

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + (i << 1);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `res_${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}`;
}

export function loadStudentProfile(): StudentProfile {
  try {
    const raw = window.localStorage.getItem(STUDENT_PROFILE_KEY);
    if (!raw) return { name: '', studentClass: '' };
    const parsed = JSON.parse(raw) as Partial<StudentProfile> | null;
    return {
      name: typeof parsed?.name === 'string' ? parsed.name : '',
      studentClass:
        typeof parsed?.studentClass === 'string' ? parsed.studentClass : '',
    };
  } catch {
    return { name: '', studentClass: '' };
  }
}

export function saveStudentProfile(profile: StudentProfile): void {
  try {
    const cleaned: StudentProfile = {
      name: profile.name.trim().slice(0, 80),
      studentClass: profile.studentClass.trim().slice(0, 40),
    };
    window.localStorage.setItem(STUDENT_PROFILE_KEY, JSON.stringify(cleaned));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadTeacherResults(): StudentResultEntry[] {
  try {
    const raw = window.localStorage.getItem(TEACHER_RESULTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StudentResultEntry =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.studentClass === 'string' &&
        typeof item.quizId === 'string' &&
        typeof item.quizTitle === 'string' &&
        typeof item.score === 'number' &&
        typeof item.total === 'number' &&
        typeof item.percentage === 'number' &&
        typeof item.timeTakenSec === 'number' &&
        typeof item.date === 'string' &&
        (item.isSample === undefined || typeof item.isSample === 'boolean')
    );
  } catch {
    return [];
  }
}

export function saveTeacherResults(entries: StudentResultEntry[]): void {
  try {
    window.localStorage.setItem(TEACHER_RESULTS_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors
  }
}

export function encodeStudentResultCode(
  entry: Omit<StudentResultEntry, 'id'>
): string {
  const payload: EncodedResultPayload = {
    v: 1,
    n: entry.name.trim().slice(0, 80) || 'Guest',
    c: entry.studentClass.trim().slice(0, 40) || '—',
    qi: entry.quizId.trim().slice(0, 80),
    qt: entry.quizTitle.trim().slice(0, 140),
    sc: Math.max(0, Math.round(entry.score)),
    to: Math.max(1, Math.round(entry.total)),
    p: Math.max(0, Math.min(100, Math.round(entry.percentage))),
    t: Math.max(0, Math.round(entry.timeTakenSec)),
    d: entry.date,
  };
  return `${RESULT_CODE_PREFIX}${encodeUtf8Base64Url(JSON.stringify(payload))}`;
}

export function buildResultShareUrl(code: string): string {
  return `${window.location.origin}${window.location.pathname}#/teacher-results?r=${encodeURIComponent(code)}`;
}

export function extractResultTokenFromHash(hash: string): string | null {
  if (!hash) return null;
  const clean = hash.startsWith('#') ? hash.slice(1) : hash;

  if (clean.startsWith('result=')) {
    try {
      return decodeURIComponent(clean.slice('result='.length));
    } catch {
      return clean.slice('result='.length);
    }
  }

  const queryIdx = clean.indexOf('?');
  if (queryIdx !== -1) {
    const route = clean.slice(0, queryIdx);
    if (route === '/teacher-results' || route === 'teacher-results') {
      const params = new URLSearchParams(clean.slice(queryIdx + 1));
      const token = params.get('r') ?? params.get('result');
      return token ? token.trim() : null;
    }
  }

  return null;
}

export function isTeacherResultsHash(hash: string): boolean {
  const clean = hash.startsWith('#') ? hash.slice(1) : hash;
  return (
    clean === '/teacher-results' ||
    clean === 'teacher-results' ||
    clean.startsWith('/teacher-results?') ||
    clean.startsWith('teacher-results?') ||
    clean.startsWith('result=')
  );
}

function extractEncodedPayloadString(rawToken: string): string | null {
  let token = rawToken.trim().replace(/^["'`(<[]+|["'`>)\]]+$/g, '');
  if (!token) return null;

  // Support full URLs or hash fragments pasted directly
  const hashIndex = token.indexOf('#');
  if (
    hashIndex !== -1 &&
    (/^https?:\/\//i.test(token) || token.startsWith('/#') || token.startsWith('#'))
  ) {
    const extracted = extractResultTokenFromHash(token.slice(hashIndex));
    if (extracted) {
      token = extracted;
    }
  } else if (token.includes('?r=') || token.includes('&r=')) {
    const qIndex = token.indexOf('?');
    if (qIndex !== -1) {
      const params = new URLSearchParams(token.slice(qIndex + 1));
      const rParam = params.get('r') ?? params.get('result');
      if (rParam) token = rParam;
    }
  } else if (token.startsWith('r=')) {
    try {
      token = decodeURIComponent(token.slice(2));
    } catch {
      token = token.slice(2);
    }
  }

  token = token.trim();
  if (token.startsWith(RESULT_CODE_PREFIX)) {
    return token.slice(RESULT_CODE_PREFIX.length);
  }
  if (token.startsWith('QS1:')) {
    return token.slice(4);
  }
  return token;
}

export function decodeSingleResultToken(
  rawToken: string
): StudentResultEntry | null {
  try {
    const payloadStr = extractEncodedPayloadString(rawToken);
    if (!payloadStr || payloadStr.length < 12) return null;

    const jsonText = decodeUtf8Base64Url(payloadStr);
    const parsed = JSON.parse(jsonText) as Partial<EncodedResultPayload> | null;
    if (!parsed || typeof parsed !== 'object') return null;

    const name =
      typeof parsed.n === 'string' ? parsed.n.trim().slice(0, 80) : '';
    const studentClass =
      typeof parsed.c === 'string' ? parsed.c.trim().slice(0, 40) : '';
    const quizId =
      typeof parsed.qi === 'string' ? parsed.qi.trim().slice(0, 80) : '';
    const quizTitle =
      typeof parsed.qt === 'string' ? parsed.qt.trim().slice(0, 140) : '';

    if (!quizTitle) return null;

    const total = Number(parsed.to);
    const score = Number(parsed.sc);
    const percentage = Number(parsed.p);
    const timeTakenSec = Number(parsed.t);
    const date = typeof parsed.d === 'string' ? parsed.d.trim() : '';

    if (
      !Number.isFinite(total) ||
      !Number.isInteger(total) ||
      total <= 0 ||
      total > 500 ||
      !Number.isFinite(score) ||
      !Number.isInteger(score) ||
      score < 0 ||
      score > total ||
      !Number.isFinite(percentage) ||
      percentage < 0 ||
      percentage > 100 ||
      !Number.isFinite(timeTakenSec) ||
      timeTakenSec < 0 ||
      timeTakenSec > 86400
    ) {
      return null;
    }

    const parsedDate = new Date(date);
    if (!date || Number.isNaN(parsedDate.getTime())) {
      return null;
    }

    const entryWithoutId = {
      name: name || 'Guest',
      studentClass: studentClass || '—',
      quizId: quizId || 'quiz',
      quizTitle,
      score,
      total,
      percentage: Math.round(percentage),
      timeTakenSec: Math.round(timeTakenSec),
      date: parsedDate.toISOString(),
    };

    return {
      id: computeResultId(entryWithoutId),
      ...entryWithoutId,
    };
  } catch {
    return null;
  }
}

export function parseBulkResultInput(rawText: string): {
  valid: StudentResultEntry[];
  invalidTokens: string[];
} {
  const tokens = rawText
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const valid: StudentResultEntry[] = [];
  const invalidTokens: string[] = [];

  for (const token of tokens) {
    const decoded = decodeSingleResultToken(token);
    if (decoded) {
      valid.push(decoded);
    } else {
      invalidTokens.push(token);
    }
  }

  return { valid, invalidTokens };
}

export function mergeTeacherResults(
  existing: StudentResultEntry[],
  incoming: StudentResultEntry[]
): {
  merged: StudentResultEntry[];
  addedCount: number;
  duplicateCount: number;
} {
  const seenIds = new Set(existing.map((e) => e.id));
  const merged = [...existing];
  let addedCount = 0;
  let duplicateCount = 0;

  for (const item of incoming) {
    if (seenIds.has(item.id)) {
      duplicateCount += 1;
    } else {
      seenIds.add(item.id);
      merged.unshift(item);
      addedCount += 1;
    }
  }

  return { merged, addedCount, duplicateCount };
}

export function formatTimeTaken(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  if (safe < 60) return `${safe}s`;
  const mins = Math.floor(safe / 60);
  const remSec = safe % 60;
  return remSec === 0 ? `${mins}m` : `${mins}m ${remSec}s`;
}

export function formatResultDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function escapeCsvField(value: string | number): string {
  let str = String(value);
  // Prevent spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportResultsToCsv(entries: StudentResultEntry[]): string {
  const headers = [
    'Name',
    'Class',
    'Quiz',
    'Quiz ID',
    'Score',
    'Total',
    'Percentage',
    'Time Taken',
    'Time Taken (Seconds)',
    'Date',
  ];

  const rows = entries.map((entry) => [
    entry.name,
    entry.studentClass,
    entry.quizTitle,
    entry.quizId,
    entry.score,
    entry.total,
    `${entry.percentage}%`,
    formatTimeTaken(entry.timeTakenSec),
    entry.timeTakenSec,
    formatResultDate(entry.date),
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvField).join(','))
    .join('\r\n');
}

export function buildSampleTeacherResults(): StudentResultEntry[] {
  const now = Date.now();
  return [
    {
      id: 'sample_res_1',
      name: 'Ayesha Khan',
      studentClass: 'Class 6A',
      quizId: 'c6-maths',
      quizTitle: 'Fractions, Ratios & Decimals',
      score: 9,
      total: 10,
      percentage: 90,
      timeTakenSec: 94,
      date: new Date(now - 1000 * 60 * 18).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_res_2',
      name: 'زید احمد',
      studentClass: 'Class 8B',
      quizId: 'c8-science',
      quizTitle: 'Force, Pressure & Light',
      score: 8,
      total: 10,
      percentage: 80,
      timeTakenSec: 112,
      date: new Date(now - 1000 * 60 * 45).toISOString(),
      isSample: true,
    },
    {
      id: 'sample_res_3',
      name: 'Rohan Verma',
      studentClass: 'Class 6A',
      quizId: 'c6-maths',
      quizTitle: 'Fractions, Ratios & Decimals',
      score: 7,
      total: 10,
      percentage: 70,
      timeTakenSec: 135,
      date: new Date(now - 1000 * 60 * 90).toISOString(),
      isSample: true,
    },
  ];
}
