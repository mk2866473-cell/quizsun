import { BookOpen, FolderHeart, Home, PlusCircle } from 'lucide-react';
import { AppView } from '../types/quiz';

interface NavbarProps {
  currentView: AppView;
  myQuizCount: number;
  onNavigate: (view: AppView) => void;
  onOpenDailyQuiz: () => void;
}

export function Navbar({
  currentView,
  myQuizCount,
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="QuizSun Home"
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg py-1"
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
            className="hidden md:flex items-center gap-7 text-sm font-semibold"
          >
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentView === 'home'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={onOpenDailyQuiz}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Daily Quiz
            </button>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentView === 'library'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Quiz Library
            </button>
            <button
              type="button"
              onClick={() => onNavigate('my-quizzes')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer tabular-nums ${
                currentView === 'my-quizzes'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              My Quizzes{myQuizCount > 0 ? ` (${myQuizCount})` : ''}
            </button>
          </nav>

          {/* Zone 3: Single primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('create')}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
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
        <div className="grid grid-cols-4 h-16 items-center">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`flex flex-col items-center justify-center h-full min-h-[44px] text-[11px] font-semibold transition-colors ${
              currentView === 'home' ? 'text-blue-600' : 'text-slate-600'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" aria-hidden="true" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('library')}
            className={`flex flex-col items-center justify-center h-full min-h-[44px] text-[11px] font-semibold transition-colors ${
              currentView === 'library' ? 'text-blue-600' : 'text-slate-600'
            }`}
          >
            <BookOpen className="w-5 h-5 mb-0.5" aria-hidden="true" />
            <span>Library</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('create')}
            className={`flex flex-col items-center justify-center h-full min-h-[44px] text-[11px] font-semibold transition-colors ${
              currentView === 'create' ? 'text-blue-600' : 'text-slate-600'
            }`}
          >
            <PlusCircle className="w-5 h-5 mb-0.5" aria-hidden="true" />
            <span>Create</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('my-quizzes')}
            className={`flex flex-col items-center justify-center h-full min-h-[44px] text-[11px] font-semibold transition-colors tabular-nums ${
              currentView === 'my-quizzes' ? 'text-blue-600' : 'text-slate-600'
            }`}
          >
            <FolderHeart className="w-5 h-5 mb-0.5" aria-hidden="true" />
            <span>Saved{myQuizCount > 0 ? ` (${myQuizCount})` : ''}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
