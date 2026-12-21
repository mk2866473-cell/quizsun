import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { Grade, GRADES, Quiz, Subject, SUBJECTS } from '../types/quiz';
import { AdBanner } from './AdBanner';
import { QuizCard } from './QuizCard';

interface LibraryPageProps {
  readyQuizzes: Quiz[];
  initialGrade?: Grade | 'all';
  onPlayQuiz: (quiz: Quiz) => void;
  onShareQuiz: (quiz: Quiz) => void;
  onPrintWorksheet: (quiz: Quiz) => void;
  onPrintKey: (quiz: Quiz) => void;
}

export function LibraryPage({
  readyQuizzes,
  initialGrade = 'all',
  onPlayQuiz,
  onShareQuiz,
  onPrintWorksheet,
  onPrintKey,
}: LibraryPageProps) {
  const [gradeFilter, setGradeFilter] = useState<Grade | 'all'>(initialGrade);
  const [subjectFilter, setSubjectFilter] = useState<Subject | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredQuizzes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return readyQuizzes.filter((quiz) => {
      if (gradeFilter !== 'all' && quiz.grade !== gradeFilter) return false;
      if (subjectFilter !== 'all' && quiz.subject !== subjectFilter) return false;
      if (!query) return true;

      const matchesTitle = quiz.title.toLowerCase().includes(query);
      const matchesSubject = quiz.subject.toLowerCase().includes(query);
      const matchesGrade = `class ${quiz.grade}`.includes(query);
      const matchesQuestion = quiz.questions.some((q) =>
        q.question.toLowerCase().includes(query)
      );
      return matchesTitle || matchesSubject || matchesGrade || matchesQuestion;
    });
  }, [readyQuizzes, gradeFilter, subjectFilter, searchQuery]);

  const resetFilters = () => {
    setGradeFilter('all');
    setSubjectFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 pb-24 md:pb-14">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
          Ready Quiz Library
        </h1>
        <p className="text-base sm:text-lg text-slate-600">
          64 ready-to-play quizzes for Class 1 to 8 across Maths, English,
          Science, General Knowledge, Geography, and History. Play online or
          print worksheets &amp; answer keys.
        </p>
      </div>

      {/* Ad Placeholder — Library Only */}
      <AdBanner slotLabel="Library Sponsor Banner · Curriculum Workbooks & Teacher Tools" />

      {/* Search & Filters */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search quizzes by title, topic, or subject..."
              aria-label="Search quizzes"
              className="w-full min-h-[46px] pl-11 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-base placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          {(gradeFilter !== 'all' ||
            subjectFilter !== 'all' ||
            searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[46px] rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Grade Filter Row */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-500">Filter by Grade</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setGradeFilter('all')}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                gradeFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Grades
            </button>
            {GRADES.map((grade) => (
              <button
                key={grade}
                type="button"
                onClick={() => setGradeFilter(grade)}
                className={`px-3.5 py-2 min-h-[40px] rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  gradeFilter === grade
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Class {grade}
              </button>
            ))}
          </div>
        </div>

        {/* Subject Filter Row */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-500">Filter by Subject</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSubjectFilter('all')}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                subjectFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Subjects
            </button>
            {SUBJECTS.map((subject) => (
              <button
                key={subject}
                type="button"
                onClick={() => setSubjectFilter(subject)}
                className={`px-3.5 py-2 min-h-[40px] rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  subjectFilter === subject
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {subject}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-600 tabular-nums">
          Showing {filteredQuizzes.length} of {readyQuizzes.length} quizzes
        </p>
      </div>

      {/* Quiz Grid or Empty State */}
      {filteredQuizzes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredQuizzes.map((quiz) => (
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
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900">
            No matching quizzes found
          </h2>
          <p className="text-slate-600 max-w-md mx-auto">
            Try clearing your search or choosing another grade and subject.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 cursor-pointer"
          >
            Show All Quizzes
          </button>
        </div>
      )}
    </div>
  );
}
