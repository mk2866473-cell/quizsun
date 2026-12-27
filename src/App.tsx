import { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { CreateQuizPage } from './components/CreateQuizPage';
import { HomePage } from './components/HomePage';
import { LibraryPage } from './components/LibraryPage';
import { MyQuizzesPage } from './components/MyQuizzesPage';
import { Navbar } from './components/Navbar';
import { PlayQuizView } from './components/PlayQuizView';
import { PrintModal } from './components/PrintModal';
import { DailyResultSummary, ResultView } from './components/ResultView';
import { ShareModal } from './components/ShareModal';
import { READY_QUIZZES } from './data/readyQuizzes';
import { AppView, Grade, PlayAnswerRecord, Quiz } from './types/quiz';
import {
  buildDailyQuiz,
  DailyQuizStatus,
  formatShortDailyDate,
  getDailyQuizStatus,
  getLocalDateKey,
  recordDailyQuizCompletion,
} from './utils/dailyQuiz';
import {
  deleteMyQuiz,
  loadMyQuizzes,
  parseQuizFromHash,
  upsertMyQuiz,
} from './utils/quizStorage';

function clearUrlHash() {
  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname);
  }
}

function isQuizHash(hash: string): boolean {
  const clean = hash.startsWith('#') ? hash.slice(1) : hash;
  return clean.startsWith('quiz=') || clean.startsWith('lib=');
}

export default function App() {
  const initialHash = window.location.hash;
  const initialSharedQuiz = parseQuizFromHash(initialHash, READY_QUIZZES);
  const initialHashError =
    isQuizHash(initialHash) && !initialSharedQuiz
      ? 'This shared quiz link looks incomplete or invalid. You can pick a ready quiz below or create your own!'
      : null;

  const [view, setView] = useState<AppView>(
    initialSharedQuiz ? 'play' : 'home'
  );
  const [myQuizzes, setMyQuizzes] = useState<Quiz[]>(() => loadMyQuizzes());
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(initialSharedQuiz);
  const [playSessionKey, setPlaySessionKey] = useState(0);
  const [createSessionKey, setCreateSessionKey] = useState(0);
  const [lastResults, setLastResults] = useState<PlayAnswerRecord[]>([]);
  const [libraryInitialGrade, setLibraryInitialGrade] = useState<
    Grade | 'all'
  >('all');
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [justSavedId, setJustSavedId] = useState<string | null>(null);
  const [sharingQuiz, setSharingQuiz] = useState<Quiz | null>(null);
  const [printingQuiz, setPrintingQuiz] = useState<Quiz | null>(null);
  const [printMode, setPrintMode] = useState<'worksheet' | 'answer-key'>(
    'worksheet'
  );
  const [isMuted, setIsMuted] = useState(false);
  const [hashError, setHashError] = useState<string | null>(initialHashError);
  const [todayKey, setTodayKey] = useState<string>(() => getLocalDateKey());
  const [dailyStatus, setDailyStatus] = useState<DailyQuizStatus>(() =>
    getDailyQuizStatus(getLocalDateKey())
  );
  const [dailyResultInfo, setDailyResultInfo] =
    useState<DailyResultSummary | null>(null);

  useEffect(() => {
    setDailyStatus(getDailyQuizStatus(todayKey));
  }, [todayKey]);

  useEffect(() => {
    const syncDate = () => {
      const current = getLocalDateKey();
      setTodayKey((prev) => (prev === current ? prev : current));
    };

    const intervalId = window.setInterval(syncDate, 30000);
    window.addEventListener('focus', syncDate);
    document.addEventListener('visibilitychange', syncDate);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncDate);
      document.removeEventListener('visibilitychange', syncDate);
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const currentHash = window.location.hash;
      if (!isQuizHash(currentHash)) return;
      const shared = parseQuizFromHash(currentHash, READY_QUIZZES);
      if (shared) {
        setHashError(null);
        setActiveQuiz(shared);
        setLastResults([]);
        setPlaySessionKey((k) => k + 1);
        setView('play');
      } else {
        setHashError(
          'This shared quiz link looks incomplete or invalid. You can pick a ready quiz below or create your own!'
        );
        setView('home');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const defaultTitle =
      'QuizSun — Free Quizzes for Class 1–10: Maths, English, Science & GK';
    if (view === 'home') {
      document.title = defaultTitle;
    } else if (view === 'library') {
      document.title = 'Ready Quiz Library (Class 1–10) — QuizSun';
    } else if (view === 'create') {
      document.title = editingQuiz
        ? `Edit "${editingQuiz.title}" — QuizSun`
        : 'Create a Quiz — QuizSun';
    } else if (view === 'my-quizzes') {
      document.title = 'My Quizzes — QuizSun';
    } else if (view === 'play' && activeQuiz) {
      document.title = activeQuiz.isDaily
        ? `${activeQuiz.title} — QuizSun`
        : `${activeQuiz.title} (Class ${activeQuiz.grade}) — QuizSun`;
    } else if (view === 'result' && activeQuiz) {
      document.title = `Results: ${activeQuiz.title} — QuizSun`;
    } else {
      document.title = defaultTitle;
    }
  }, [view, activeQuiz, editingQuiz]);

  const navigateTo = (nextView: AppView) => {
    clearUrlHash();
    setHashError(null);
    if (nextView === 'create') {
      setEditingQuiz(null);
      setCreateSessionKey((k) => k + 1);
    }
    if (nextView === 'library') {
      setLibraryInitialGrade('all');
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayQuiz = (quiz: Quiz) => {
    setHashError(null);
    setDailyResultInfo(null);
    setActiveQuiz(quiz);
    setLastResults([]);
    setPlaySessionKey((k) => k + 1);
    setView('play');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayDailyQuiz = () => {
    clearUrlHash();
    const currentDateKey = getLocalDateKey();
    setTodayKey(currentDateKey);
    const dailyQuiz = buildDailyQuiz(READY_QUIZZES, currentDateKey);
    handlePlayQuiz(dailyQuiz);
  };

  const handleViewDailyResults = () => {
    const currentDateKey = getLocalDateKey();
    const status = getDailyQuizStatus(currentDateKey);
    setTodayKey(currentDateKey);
    setDailyStatus(status);
    if (!status.isCompletedToday || !status.todayRecords) {
      handlePlayDailyQuiz();
      return;
    }
    const dailyQuiz = buildDailyQuiz(READY_QUIZZES, currentDateKey);
    setHashError(null);
    setActiveQuiz({
      ...dailyQuiz,
      title: `Daily Quiz · ${formatShortDailyDate(currentDateKey)}`,
    });
    setLastResults(status.todayRecords);
    setDailyResultInfo({
      streak: status.streak,
      isReplay: false,
      recordedScore: status.todayScore ?? 0,
      recordedTotal: status.todayTotal,
      isViewingSaved: true,
    });
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayDemo = () => {
    const demoQuiz =
      READY_QUIZZES.find((q) => q.id === 'c3-science') ?? READY_QUIZZES[0];
    handlePlayQuiz(demoQuiz);
  };

  const handleBrowseLibrary = (gradeFilter?: Grade) => {
    clearUrlHash();
    setHashError(null);
    setLibraryInitialGrade(gradeFilter ?? 'all');
    setView('library');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveQuiz = (quiz: Quiz) => {
    const updated = upsertMyQuiz(quiz);
    setMyQuizzes(updated);
    setEditingQuiz(null);
    setJustSavedId(quiz.id);
    setView('my-quizzes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditQuiz = (quiz: Quiz) => {
    setEditingQuiz(quiz);
    setCreateSessionKey((k) => k + 1);
    setView('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteQuiz = (quizId: string) => {
    const updated = deleteMyQuiz(quizId);
    setMyQuizzes(updated);
  };

  const handleFinishQuiz = (records: PlayAnswerRecord[]) => {
    if (activeQuiz?.isDaily && activeQuiz.dailyDateKey) {
      const score = records.filter((r) => r.isCorrect).length;
      const outcome = recordDailyQuizCompletion(
        activeQuiz.dailyDateKey,
        score,
        activeQuiz.questions.length,
        records
      );
      setTodayKey(getLocalDateKey());
      setDailyStatus(outcome.status);
      setDailyResultInfo({
        streak: outcome.status.streak,
        isReplay: outcome.wasReplay,
        recordedScore: outcome.recordedScore,
        recordedTotal: outcome.recordedTotal,
      });
    } else {
      setDailyResultInfo(null);
    }
    setLastResults(records);
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayAgain = () => {
    if (!activeQuiz) return;
    if (activeQuiz.isDaily) {
      handlePlayDailyQuiz();
      return;
    }
    setDailyResultInfo(null);
    setLastResults([]);
    setPlaySessionKey((k) => k + 1);
    setView('play');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPrint = (quiz: Quiz, mode: 'worksheet' | 'answer-key') => {
    setPrintingQuiz(quiz);
    setPrintMode(mode);
  };

  const isPlayExperience = view === 'play' || view === 'result';

  return (
    <>
      <div
        className={`min-h-screen flex flex-col bg-slate-50 text-slate-900 ${
          printingQuiz ? 'no-print' : ''
        }`}
      >
        <Navbar
          currentView={view}
          myQuizCount={myQuizzes.length}
          onNavigate={navigateTo}
          onOpenDailyQuiz={handlePlayDailyQuiz}
        />

        <main className="flex-1">
          {hashError && !isPlayExperience && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 no-print">
              <div
                role="alert"
                className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 flex items-center justify-between gap-4 text-amber-950 text-sm font-semibold"
              >
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
                  <span>{hashError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    clearUrlHash();
                    setHashError(null);
                  }}
                  aria-label="Dismiss notice"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-amber-800 hover:bg-amber-100 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {view === 'home' && (
            <HomePage
              readyQuizzes={READY_QUIZZES}
              dailyDateKey={todayKey}
              dailyStatus={dailyStatus}
              onPlayDailyQuiz={handlePlayDailyQuiz}
              onViewDailyResults={handleViewDailyResults}
              onCreateQuiz={() => navigateTo('create')}
              onPlayDemo={handlePlayDemo}
              onBrowseLibrary={handleBrowseLibrary}
              onPlayQuiz={handlePlayQuiz}
              onShareQuiz={(quiz) => setSharingQuiz(quiz)}
              onPrintWorksheet={(quiz) => openPrint(quiz, 'worksheet')}
              onPrintKey={(quiz) => openPrint(quiz, 'answer-key')}
            />
          )}

          {view === 'library' && (
            <LibraryPage
              readyQuizzes={READY_QUIZZES}
              dailyDateKey={todayKey}
              dailyStatus={dailyStatus}
              initialGrade={libraryInitialGrade}
              onPlayDailyQuiz={handlePlayDailyQuiz}
              onPlayQuiz={handlePlayQuiz}
              onShareQuiz={(quiz) => setSharingQuiz(quiz)}
              onPrintWorksheet={(quiz) => openPrint(quiz, 'worksheet')}
              onPrintKey={(quiz) => openPrint(quiz, 'answer-key')}
            />
          )}

          {view === 'create' && (
            <CreateQuizPage
              key={`${editingQuiz?.id ?? 'new'}-${createSessionKey}`}
              editingQuiz={editingQuiz}
              onSaveQuiz={handleSaveQuiz}
              onCancel={() =>
                navigateTo(editingQuiz ? 'my-quizzes' : 'home')
              }
            />
          )}

          {view === 'my-quizzes' && (
            <MyQuizzesPage
              quizzes={myQuizzes}
              justSavedId={justSavedId}
              onPlayQuiz={handlePlayQuiz}
              onShareQuiz={(quiz) => setSharingQuiz(quiz)}
              onEditQuiz={handleEditQuiz}
              onDeleteQuiz={handleDeleteQuiz}
              onPrintWorksheet={(quiz) => openPrint(quiz, 'worksheet')}
              onPrintKey={(quiz) => openPrint(quiz, 'answer-key')}
              onCreateNew={() => navigateTo('create')}
              onBrowseLibrary={() => navigateTo('library')}
            />
          )}

          {view === 'play' && activeQuiz && (
            <PlayQuizView
              key={`${activeQuiz.id}-${playSessionKey}`}
              quiz={activeQuiz}
              dailyStatus={activeQuiz.isDaily ? dailyStatus : undefined}
              isMuted={isMuted}
              onToggleMute={() => setIsMuted((m) => !m)}
              onFinish={handleFinishQuiz}
              onExit={() => navigateTo('home')}
              onShare={(quiz) => setSharingQuiz(quiz)}
              onPrintWorksheet={(quiz) => openPrint(quiz, 'worksheet')}
              onPrintKey={(quiz) => openPrint(quiz, 'answer-key')}
            />
          )}

          {view === 'result' && activeQuiz && (
            <ResultView
              quiz={activeQuiz}
              records={lastResults}
              dailyResultInfo={activeQuiz.isDaily ? dailyResultInfo : null}
              isMuted={isMuted}
              onToggleMute={() => setIsMuted((m) => !m)}
              onPlayAgain={handlePlayAgain}
              onCreateOwnQuiz={() => navigateTo('create')}
              onBackHome={() => navigateTo('home')}
            />
          )}
        </main>

        {!isPlayExperience && (
          <footer className="border-t border-slate-200 bg-white py-6 px-4 sm:px-6 text-center text-sm text-slate-500 mb-16 md:mb-0 no-print">
            <p>
              QuizSun — Free quiz maker for Class 1 to 10 teachers &amp; students.
              Quizzes save locally in your browser.
            </p>
          </footer>
        )}
      </div>

      <ShareModal quiz={sharingQuiz} onClose={() => setSharingQuiz(null)} />
      <PrintModal
        quiz={printingQuiz}
        initialMode={printMode}
        onClose={() => setPrintingQuiz(null)}
      />
    </>
  );
}
