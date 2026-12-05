import { useEffect, useMemo, useState } from 'react';
import { DownloadCloud, Sparkles } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { LearnTab } from './components/LearnTab';
import { ProfileTab } from './components/ProfileTab';
import { QuizTab } from './components/QuizTab';
import { ReadTab } from './components/ReadTab';
import { SpeechControlPill } from './components/SpeechControlPill';
import {
  AppDataState,
  Article,
  ReviewRating,
  SpeechAccent,
  SpeechRate,
  TabKey,
  WordItem
} from './types';
import {
  applyQuizOutcome,
  applySm2Review,
  createEmptyDailyProgress,
  getLearnQueue,
  getTodayKey
} from './utils/sm2';
import {
  exportBackupJson,
  getDefaultAppState,
  loadAppState,
  parseBackupJson,
  parseBatchWords,
  saveAppState
} from './utils/storage';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const TAB_TITLES: Record<TabKey, string> = {
  learn: '今日背词',
  read: '语境阅读',
  quiz: '随身测验',
  profile: '词库与统计'
};

export function App() {
  const [state, setState] = useState<AppDataState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<TabKey>('learn');
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const dueCount = useMemo(() => getLearnQueue(state.words).length, [state.words]);
  const mistakeCount = useMemo(
    () => state.words.filter((w) => w.wrongCount > 0 && w.status !== 'mastered').length,
    [state.words]
  );

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const withTodayCheckIn = (prev: AppDataState, wordId: string): AppDataState => {
    const today = getTodayKey();
    const baseProgress =
      prev.dailyProgress.date === today
        ? prev.dailyProgress
        : createEmptyDailyProgress(today);

    const reviewedWordIds = baseProgress.reviewedWordIds.includes(wordId)
      ? baseProgress.reviewedWordIds
      : [...baseProgress.reviewedWordIds, wordId];

    const checkInDates = prev.checkInDates.includes(today)
      ? prev.checkInDates
      : [...prev.checkInDates, today];

    return {
      ...prev,
      checkInDates,
      dailyProgress: {
        ...baseProgress,
        reviewedCount: baseProgress.reviewedCount + 1,
        reviewedWordIds
      }
    };
  };

  const handleRateWord = (wordId: string, rating: ReviewRating) => {
    const now = Date.now();
    setState((prev) => {
      const updatedWords = prev.words.map((w) =>
        w.id === wordId ? applySm2Review(w, rating, now) : w
      );
      return withTodayCheckIn({ ...prev, words: updatedWords }, wordId);
    });
  };

  const handleRecordQuizAnswer = (wordId: string, isCorrect: boolean) => {
    const now = Date.now();
    setState((prev) => {
      const today = getTodayKey();
      const baseProgress =
        prev.dailyProgress.date === today
          ? prev.dailyProgress
          : createEmptyDailyProgress(today);

      const updatedWords = prev.words.map((w) =>
        w.id === wordId ? applyQuizOutcome(w, isCorrect, now) : w
      );

      const checkInDates = prev.checkInDates.includes(today)
        ? prev.checkInDates
        : [...prev.checkInDates, today];

      return {
        ...prev,
        words: updatedWords,
        checkInDates,
        dailyProgress: {
          ...baseProgress,
          quizTotal: baseProgress.quizTotal + 1,
          quizCorrect: baseProgress.quizCorrect + (isCorrect ? 1 : 0)
        }
      };
    });
  };

  const handleAddWordFromReader = (wordData: {
    word: string;
    phonetic: string;
    partOfSpeech: string;
    meaning: string;
    example: string;
    mnemonic?: string;
  }) => {
    const now = Date.now();
    setState((prev) => {
      const exists = prev.words.some(
        (w) => w.word.toLowerCase() === wordData.word.toLowerCase()
      );
      if (exists) return prev;

      const newWord: WordItem = {
        id: `reader-${now}`,
        word: wordData.word,
        phonetic: wordData.phonetic,
        partOfSpeech: wordData.partOfSpeech,
        meaning: wordData.meaning,
        example: wordData.example,
        exampleCn: '',
        mnemonic: wordData.mnemonic ?? '来自语境阅读划词收藏。',
        status: 'new',
        repetitions: 0,
        interval: 0,
        easeFactor: 2.5,
        nextReviewAt: now,
        wrongCount: 0,
        createdAt: now,
        source: 'reader'
      };
      return {
        ...prev,
        words: [newWord, ...prev.words]
      };
    });
  };

  const handleAddCustomArticle = (article: Article) => {
    setState((prev) => ({
      ...prev,
      customArticles: [article, ...prev.customArticles]
    }));
  };

  const handleDeleteCustomArticle = (articleId: string) => {
    setState((prev) => ({
      ...prev,
      customArticles: prev.customArticles.filter((a) => a.id !== articleId)
    }));
  };

  const handleUpdateAccent = (accent: SpeechAccent) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, accent }
    }));
  };

  const handleUpdateRate = (rate: SpeechRate) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, rate }
    }));
  };

  const handleUpdateGoal = (dailyGoal: number) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, dailyGoal }
    }));
  };

  const handleBatchImport = (rawText: string) => {
    const { added, skipped } = parseBatchWords(rawText, state.words);
    if (added.length > 0) {
      setState((prev) => ({
        ...prev,
        words: [...added, ...prev.words]
      }));
    }
    return { addedCount: added.length, skipped };
  };

  const handleDeleteWord = (id: string) => {
    setState((prev) => ({
      ...prev,
      words: prev.words.filter((w) => w.id !== id)
    }));
  };

  const handleImportJson = (rawText: string) => {
    const imported = parseBackupJson(rawText);
    setState(imported);
  };

  const handleResetDefault = () => {
    setState(getDefaultAppState());
  };

  return (
    <div className="min-h-dvh bg-slate-100">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-slate-50 shadow-2xl">
        {/* Safe-area Top Bar */}
        <header
          className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/90 px-4 pb-3 pt-3 backdrop-blur-md"
          style={{ paddingTop: 'calc(0.75rem + env(safe-area-inset-top))' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-wide text-indigo-600">
                  LexiFlow
                </div>
                <h1 className="text-sm font-bold leading-tight text-slate-900">
                  {TAB_TITLES[activeTab]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {installPrompt && (
                <button
                  type="button"
                  onClick={handleInstallPwa}
                  className="flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm active:scale-95"
                >
                  <DownloadCloud className="h-3.5 w-3.5" />
                  安装 App
                </button>
              )}
              <SpeechControlPill
                accent={state.settings.accent}
                rate={state.settings.rate}
                onChangeAccent={handleUpdateAccent}
                onChangeRate={handleUpdateRate}
              />
            </div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main
          className="flex-1 overflow-y-auto px-4 pt-4"
          style={{ paddingBottom: 'calc(5.25rem + env(safe-area-inset-bottom))' }}
        >
          {activeTab === 'learn' && (
            <LearnTab
              words={state.words}
              accent={state.settings.accent}
              rate={state.settings.rate}
              dailyGoal={state.settings.dailyGoal}
              dailyProgress={state.dailyProgress}
              onRateWord={handleRateWord}
              onGoToQuiz={() => setActiveTab('quiz')}
            />
          )}

          {activeTab === 'read' && (
            <ReadTab
              words={state.words}
              customArticles={state.customArticles}
              accent={state.settings.accent}
              rate={state.settings.rate}
              onAddWord={handleAddWordFromReader}
              onAddCustomArticle={handleAddCustomArticle}
              onDeleteCustomArticle={handleDeleteCustomArticle}
            />
          )}

          {activeTab === 'quiz' && (
            <QuizTab
              words={state.words}
              accent={state.settings.accent}
              rate={state.settings.rate}
              onRecordQuizAnswer={handleRecordQuizAnswer}
              onGoToLearn={() => setActiveTab('learn')}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileTab
              state={state}
              onUpdateGoal={handleUpdateGoal}
              onUpdateAccent={handleUpdateAccent}
              onUpdateRate={handleUpdateRate}
              onBatchImport={handleBatchImport}
              onDeleteWord={handleDeleteWord}
              onExportJson={() => exportBackupJson(state)}
              onImportJson={handleImportJson}
              onResetDefault={handleResetDefault}
            />
          )}
        </main>

        {/* Bottom Fixed Tab Bar */}
        <BottomNav
          activeTab={activeTab}
          onSelect={setActiveTab}
          dueCount={dueCount}
          mistakeCount={mistakeCount}
        />
      </div>
    </div>
  );
}

export default App;
