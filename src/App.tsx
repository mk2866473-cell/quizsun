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
import { TeacherResultsPage } from './components/TeacherResultsPage';
import { READY_QUIZZES } from './data/readyQuizzes';
import {
  AppView,
  Grade,
  PlayAnswerRecord,
  PlaySessionMeta,
  Quiz,
  StudentResultEntry,
} from './types/quiz';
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
import {
  decodeSingleResultToken,
  extractResultTokenFromHash,
  isTeacherResultsHash,
  loadTeacherResults,
  mergeTeacherResults,
  saveTeacherResults,
} from './utils/teacherResults';

function clearUrlHash() {
  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname);
  }
}

function setTeacherResultsHash() {
  const targetHash = '#/teacher-results';
  if (window.location.hash !== targetHash) {
    window.history.replaceState(null, '', `${window.location.pathname}${targetHash}`);
  }
}

function isQuizHash(hash: string): boolean {
  const clean = hash.startsWith('#') ? hash.slice(1) : hash;
  return clean.startsWith('quiz=') || clean.startsWith('lib=');
}

function scrollToTop() {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
}

export default function App() {
  const [initialBoot] = useState(() => {
    const initialHash = window.location.hash;
    const sharedQuiz = parseQuizFromHash(initialHash, READY_QUIZZES);
    const hashErr =
      isQuizHash(initialHash) && !sharedQuiz
        ? 'This shared quiz link looks incomplete or invalid. You can pick a ready quiz below or create your own!'
        : null;

    const storedResults = loadTeacherResults();
    const isTeacherRoute = !sharedQuiz && isTeacherResultsHash(initialHash);
    const resultToken = isTeacherRoute
      ? extractResultTokenFromHash(initialHash)
      : null;

    let bootResults = storedResults;
    let bootNotice: { type: 'success' | 'error'; message: string } | null = null;

    if (resultToken) {
      const decoded = decodeSingleResultToken(resultToken);
      if (decoded) {
        const { merged, addedCount } = mergeTeacherResults(storedResults, [
          decoded,
        ]);
        bootResults = merged;
        if (addedCount > 0) {
          saveTeacherResults(merged);
        }
        bootNotice = {
          type: 'success',
          message:
            addedCount > 0
              ? `Imported result for ${decoded.name} (${decoded.score}/${decoded.total}).`
              : `${decoded.name}'s result is already in your Teacher Results table.`,
        };
      } else {
        bootNotice = {
          type: 'error',
          message:
            'This shared result link looks incomplete or invalid. You can paste valid result codes below.',
        };
      }
    }

    const initialView: AppView = sharedQuiz
      ? 'play'
      : isTeacherRoute
        ? 'teacher-results'
        : 'home';

    return {
      sharedQuiz,
      hashErr,
      initialView,
      bootResults,
      bootNotice,
      hadResultToken: Boolean(resultToken),
    };
  });

  const [view, setView] = useState<AppView>(initialBoot.initialView);
  const [myQuizzes, setMyQuizzes] = useState<Quiz[]>(() => loadMyQuizzes());
  const [teacherResults, setTeacherResults] = useState<StudentResultEntry[]>(
    () => initialBoot.bootResults
  );
  const [teacherNotice, setTeacherNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(initialBoot.bootNotice);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(
    initialBoot.sharedQuiz
  );
  const [isSharedPlaySession, setIsSharedPlaySession] = useState<boolean>(
    Boolean(initialBoot.sharedQuiz)
  );
  const [playSessionKey, setPlaySessionKey] = useState(0);
  const [createSessionKey, setCreateSessionKey] = useState(0);
  const [lastResults, setLastResults] = useState<PlayAnswerRecord[]>([]);
  const [lastPlayMeta, setLastPlayMeta] = useState<PlaySessionMeta | null>(
    null
  );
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
  const [hashError, setHashError] = useState<string | null>(
    initialBoot.hashErr
  );
  const [todayKey, setTodayKey] = useState<string>(() => getLocalDateKey());
  const [dailyStatus, setDailyStatus] = useState<DailyQuizStatus>(() =>
    getDailyQuizStatus(getLocalDateKey())
  );
  const [dailyResultInfo, setDailyResultInfo] =
    useState<DailyResultSummary | null>(null);

  useEffect(() => {
    if (initialBoot.hadResultToken) {
      setTeacherResultsHash();
    }
  }, [initialBoot.hadResultToken]);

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

      if (isQuizHash(currentHash)) {
        const shared = parseQuizFromHash(currentHash, READY_QUIZZES);
        if (shared) {
          setHashError(null);
          setDailyResultInfo(null);
          setIsSharedPlaySession(true);
          setLastPlayMeta(null);
          setActiveQuiz(shared);
          setLastResults([]);
          setPlaySessionKey((k) => k + 1);
          setView('play');
        } else {
          setIsSharedPlaySession(false);
          setHashError(
            'This shared quiz link looks incomplete or invalid. You can pick a ready quiz below or create your own!'
          );
          setView('home');
        }
        return;
      }

      if (isTeacherResultsHash(currentHash)) {
        setHashError(null);
        const token = extractResultTokenFromHash(currentHash);
        if (token) {
          const decoded = decodeSingleResultToken(token);
          if (decoded) {
            setTeacherResults((prev) => {
              const { merged, addedCount } = mergeTeacherResults(prev, [
                decoded,
              ]);
              if (addedCount > 0) {
                saveTeacherResults(merged);
              }
              setTeacherNotice({
                type: 'success',
                message:
                  addedCount > 0
                    ? `Imported result for ${decoded.name} (${decoded.score}/${decoded.total}).`
                    : `${decoded.name}'s result is already in your Teacher Results table.`,
              });
              return merged;
            });
          } else {
            setTeacherNotice({
              type: 'error',
              message:
                'This shared result link looks incomplete or invalid. You can paste valid result codes below.',
            });
          }
          setTeacherResultsHash();
        }
        setView('teacher-results');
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
    } else if (view === 'teacher-results') {
      document.title = 'Teacher Results — QuizSun';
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
    if (nextView === 'teacher-results') {
      setTeacherResultsHash();
    } else {
      clearUrlHash();
    }
    setHashError(null);
    if (nextView === 'create') {
      setEditingQuiz(null);
      setCreateSessionKey((k) => k + 1);
    }
    if (nextView === 'library') {
      setLibraryInitialGrade('all');
    }
    setView(nextView);
    scrollToTop();
  };

  const handlePlayQuiz = (quiz: Quiz) => {
    setHashError(null);
    setDailyResultInfo(null);
    setIsSharedPlaySession(false);
    setLastPlayMeta(null);
    setActiveQuiz(quiz);
    setLastResults([]);
    setPlaySessionKey((k) => k + 1);
    setView('play');
    scrollToTop();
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
    setLastPlayMeta(null);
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
    scrollToTop();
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
    scrollToTop();
  };

  const handleSaveQuiz = (quiz: Quiz) => {
    const updated = upsertMyQuiz(quiz);
    setMyQuizzes(updated);
    setEditingQuiz(null);
    setJustSavedId(quiz.id);
    setView('my-quizzes');
    scrollToTop();
  };

  const handleEditQuiz = (quiz: Quiz) => {
    setEditingQuiz(quiz);
    setCreateSessionKey((k) => k + 1);
    setView('create');
    scrollToTop();
  };

  const handleDeleteQuiz = (quizId: string) => {
    const updated = deleteMyQuiz(quizId);
    setMyQuizzes(updated);
  };

  const handleImportTeacherResults = (entries: StudentResultEntry[]) => {
    const { merged, addedCount, duplicateCount } = mergeTeacherResults(
      teacherResults,
      entries
    );
    if (addedCount > 0) {
      setTeacherResults(merged);
      saveTeacherResults(merged);
    }
    return { addedCount, duplicateCount };
  };

  const handleRemoveTeacherResult = (id: string) => {
    const updated = teacherResults.filter((item) => item.id !== id);
    setTeacherResults(updated);
    saveTeacherResults(updated);
  };

  const handleClearTeacherResults = () => {
    setTeacherResults([]);
    saveTeacherResults([]);
    setTeacherNotice(null);
  };

  const handleFinishQuiz = (
    records: PlayAnswerRecord[],
    meta: PlaySessionMeta
  ) => {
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
    setLastPlayMeta(meta);
    setLastResults(records);
    setView('result');
    scrollToTop();
  };

  const handlePlayAgain = () => {
    if (!activeQuiz) return;
    if (activeQuiz.isDaily) {
      handlePlayDailyQuiz();
      return;
    }
    setDailyResultInfo(null);
    setLastPlayMeta(null);
    setLastResults([]);
    setPlaySessionKey((k) => k + 1);
    setView('play');
    scrollToTop();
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
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-blue-700 focus:text-white focus:text-sm focus:font-bold focus:shadow-lg"
        >
          Skip to main content
        </a>

        <Navbar
          currentView={view}
          myQuizCount={myQuizzes.length}
          teacherResultCount={teacherResults.length}
          onNavigate={navigateTo}
          onOpenDailyQuiz={handlePlayDailyQuiz}
        />

        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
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
              onOpenTeacherResults={() => navigateTo('teacher-results')}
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

          {view === 'teacher-results' && (
            <TeacherResultsPage
              results={teacherResults}
              externalNotice={teacherNotice}
              onDismissExternalNotice={() => setTeacherNotice(null)}
              onImportResults={handleImportTeacherResults}
              onRemoveResult={handleRemoveTeacherResult}
              onClearAll={handleClearTeacherResults}
            />
          )}

          {view === 'play' && activeQuiz && (
            <PlayQuizView
              key={`${activeQuiz.id}-${playSessionKey}`}
              quiz={activeQuiz}
              isSharedLink={isSharedPlaySession}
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
              playMeta={lastPlayMeta}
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
            <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span>
                QuizSun — Free quiz maker for Class 1 to 10 teachers &amp;
                students. Quizzes save locally in your browser.
              </span>
              <span aria-hidden="true">·</span>
              <a
                href="#/teacher-results"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('teacher-results');
                }}
                className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
              >
                Teacher Results
              </a>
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
