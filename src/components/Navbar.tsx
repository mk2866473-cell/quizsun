import {
  BookOpen,
  ClipboardCheck,
  FolderHeart,
  Home,
  PlusCircle,
} from 'lucide-react';
import { AppView } from '../types/quiz';

interface NavbarProps {
  currentView: AppView;
  myQuizCount: number;
  teacherResultCount?: number;
  onNavigate: (view: AppView) => void;
  onOpenDailyQuiz: () => void;
}

export function Navbar({
  currentView,
  myQuizCount,
  teacherResultCount = 0,
  onNavigate,
  onOpenDailyQuiz,
}: NavbarProps) {
  const isPlayExperience = currentView === 'play' || currentView === 'result';

  if (isPlayExperience) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="QuizSun Home"
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 rounded-lg py-1 cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5"
                aria-hidden="true"
              >
                <path
                  d="M12 3l2.4 5.2L20 9l-4.1 3.9 1 5.6L12 15.8 7.1 18.5l1-5.6L4 9l5.6-.8L12 3z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <span className="font-display text-2xl font-extrabold tracking-tight text-slate-900">
              QuizSun
            </span>
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-6 text-sm font-semibold"
          >
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-current={currentView === 'home' ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 py-1.5 rounded-md border-b-2 transition-colors motion-reduce:transition-none cursor-pointer ${
                currentView === 'home'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-700 hover:text-slate-900'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={onOpenDailyQuiz}
              className="whitespace-nowrap shrink-0 py-1.5 rounded-md border-b-2 border-transparent text-slate-700 hover:text-slate-900 transition-colors motion-reduce:transition-none cursor-pointer"
            >
              Daily Quiz
            </button>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              aria-current={currentView === 'library' ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 py-1.5 rounded-md border-b-2 transition-colors motion-reduce:transition-none cursor-pointer ${
                currentView === 'library'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-700 hover:text-slate-900'
              }`}
            >
              Quiz Library
            </button>
            <button
              type="button"
              onClick={() => onNavigate('my-quizzes')}
              aria-current={currentView === 'my-quizzes' ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 py-1.5 rounded-md border-b-2 transition-colors motion-reduce:transition-none cursor-pointer tabular-nums ${
                currentView === 'my-quizzes'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-700 hover:text-slate-900'
              }`}
            >
              My Quizzes{myQuizCount > 0 ? ` (${myQuizCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('teacher-results')}
              aria-current={currentView === 'teacher-results' ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 py-1.5 rounded-md border-b-2 transition-colors motion-reduce:transition-none cursor-pointer tabular-nums ${
                currentView === 'teacher-results'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-700 hover:text-slate-900'
              }`}
            >
              Teacher Results
              {teacherResultCount > 0 ? ` (${teacherResultCount})` : ''}
            </button>
          </nav>

          {/* Zone 3: Single primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('create')}
              aria-current={currentView === 'create' ? 'page' : undefined}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Create Quiz</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 no-print"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-current={currentView === 'home' ? 'page' : undefined}
            aria-label="Home"
            className={`flex flex-col items-center justify-center h-full min-h-[44px] text-[11px] font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-offset-[-3px] cursor-pointer ${
              currentView === 'home' ? 'text-blue-700' : 'text-slate-700'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" aria-hidden="true" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('library')}
            aria-current={currentView === 'library' ? 'page' : undefined}
            aria-label="Quiz Library"
            className={`flex flex-col items-center justify-center h-full min-h-[44px] text-[11px] font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-offset-[-3px] cursor-pointer ${
              currentView === 'library' ? 'text-blue-700' : 'text-slate-700'
            }`}
          >
            <BookOpen className="w-5 h-5 mb-0.5" aria-hidden="true" />
            <span>Library</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            aria-current={currentView === 'create' ? 'page' : undefined}
            aria-label="Create Quiz"
            className={`flex flex-col items-center justify-center h-full min-h-[44px] text-[11px] font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-offset-[-3px] cursor-pointer ${
              currentView === 'create' ? 'text-blue-700' : 'text-slate-700'
            }`}
          >
            <PlusCircle className="w-5 h-5 mb-0.5" aria-hidden="true" />
            <span>Create</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('my-quizzes')}
            aria-current={currentView === 'my-quizzes' ? 'page' : undefined}
            aria-label={`Saved Quizzes${myQuizCount > 0 ? ` (${myQuizCount})` : ''}`}
            className={`flex flex-col items-center justify-center h-full min-h-[44px] text-[11px] font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-offset-[-3px] tabular-nums cursor-pointer ${
              currentView === 'my-quizzes' ? 'text-blue-700' : 'text-slate-700'
            }`}
          >
            <FolderHeart className="w-5 h-5 mb-0.5" aria-hidden="true" />
            <span>Saved{myQuizCount > 0 ? ` (${myQuizCount})` : ''}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('teacher-results')}
            aria-current={currentView === 'teacher-results' ? 'page' : undefined}
            aria-label={`Teacher Results${teacherResultCount > 0 ? ` (${teacherResultCount})` : ''}`}
            className={`flex flex-col items-center justify-center h-full min-h-[44px] text-[11px] font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-offset-[-3px] tabular-nums cursor-pointer ${
              currentView === 'teacher-results'
                ? 'text-blue-700'
                : 'text-slate-700'
            }`}
          >
            <ClipboardCheck className="w-5 h-5 mb-0.5" aria-hidden="true" />
            <span>
              Results{teacherResultCount > 0 ? ` (${teacherResultCount})` : ''}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
