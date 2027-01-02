export type Grade = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type Subject =
  | 'Maths'
  | 'English'
  | 'Science'
  | 'General Knowledge'
  | 'Geography'
  | 'History';

export type QuestionTimeLimit = 15 | 30 | 60;

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  timeLimit: QuestionTimeLimit;
}

export interface Quiz {
  id: string;
  title: string;
  teacherName?: string;
  grade: Grade;
  subject: Subject;
  questions: QuizQuestion[];
  isBuiltIn?: boolean;
  isDaily?: boolean;
  dailyDateKey?: string;
  createdAt?: number;
}

export interface PlayAnswerRecord {
  questionId: string;
  questionText: string;
  options: [string, string, string, string];
  selectedIndex: number | null;
  correctIndex: 0 | 1 | 2 | 3;
  isCorrect: boolean;
  timedOut: boolean;
}

export type AppView =
  | 'home'
  | 'library'
  | 'create'
  | 'my-quizzes'
  | 'teacher-results'
  | 'play'
  | 'result';

export interface StudentProfile {
  name: string;
  studentClass: string;
}

export interface PlaySessionMeta {
  timeTakenSec: number;
  studentName: string;
  studentClass: string;
  skippedStudentInfo: boolean;
}

export interface StudentResultEntry {
  id: string;
  name: string;
  studentClass: string;
  quizId: string;
  quizTitle: string;
  score: number;
  total: number;
  percentage: number;
  timeTakenSec: number;
  date: string;
  isSample?: boolean;
}

export const GRADES: Grade[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const SUBJECTS: Subject[] = [
  'Maths',
  'English',
  'Science',
  'General Knowledge',
  'Geography',
  'History',
];
