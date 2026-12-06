import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DownloadCloud, Sparkles } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { LearnTab } from './components/LearnTab';
import { ProfileTab } from './components/ProfileTab';
import { QuizTab } from './components/QuizTab';
import { ReadTab } from './components/ReadTab';
import { SpeechControlPill } from './components/SpeechControlPill';
import { TranslateTab } from './components/TranslateTab';
import {
  AppDataState,
  Article,
  ReviewRating,
  SpeechAccent,
  SpeechRate,
  TabKey,
  TranslationHistoryItem,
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
  fetchIeltsVocabRecords,
  getDefaultAppState,
  loadAppStateFromIdb,
  mergeIeltsRecordsIntoWords,
  parseBackupJson,
  parseBatchWords,
  saveAppStateToIdb,
  saveTranslateHistoryToLocal
} from './utils/storage';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type IeltsSyncStatus = 'idle' | 'syncing' | 'ready' | 'error';

const TAB_TITLES: Record<TabKey, string> = {
  learn: '今日背词',
  read: '外刊精读',
  translate: '查词翻译',
  quiz: '随身测验',
  profile: '词库与统计'
};

export function App() {
  // Instant first-frame startup with 30 base words
  const [state, setState] = useState<AppDataState>(() => getDefaultAppState());
  const [activeTab, setActiveTab] = useState<TabKey>('learn');
  const [ieltsSyncStatus, setIeltsSyncStatus] = useState<IeltsSyncStatus>('idle');
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const isHydratedRef = useRef(false);

  const syncIeltsVocab = useCallback(async () => {
    setIeltsSyncStatus('syncing');
    try {
      const records = await fetchIeltsVocabRecords();
      if (records.length > 0) {
        setState((prev) => {
          const { mergedWords } = mergeIeltsRecordsIntoWords(prev.words, records);
          return { ...prev, words: mergedWords };
        });
      }
      setIeltsSyncStatus('ready');
    } catch {
      setIeltsSyncStatus('error');
    }
  }, []);

  // Hydrate from IndexedDB, then silently fetch & merge 8,500+ IELTS words if needed
  useEffect(() => {
    let cancelled = false;

    const boot = async () => {
      const loaded = await loadAppStateFromIdb();
      if (cancelled) return;

      setState(loaded);
      isHydratedRef.current = true;

      const hasIeltsCached = loaded.words.some((w) => w.source === 'ielts');
      if (hasIeltsCached) {
        setIeltsSyncStatus('ready');
      } else {
        await syncIeltsVocab();
      }
    };

    void boot();
    return () => {
      cancelled = true;
    };
  }, [syncIeltsVocab]);

  // Persist to IndexedDB whenever state updates after hydration
  useEffect(() => {
    if (!isHydratedRef.current) return;
    void saveAppStateToIdb(state);
  }, [state]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const todayNewCount = useMemo(() => {
    const today = getTodayKey();
    if (state.dailyProgress.date !== today) return 0;
    return state.dailyProgress.newWordIds?.length ?? 0;
  }, [state.dailyProgress]);

  const dueCount = useMemo(
    () =>
      getLearnQueue(state.words, Date.now(), {
        dailyNewLimit: state.settings.dailyNewLimit,
        newWordsTodayCount: todayNewCount
      }).length,
    [state.words, state.settings.dailyNewLimit, todayNewCount]
  );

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

  const withTodayCheckIn = (
    prev: AppDataState,
    wordId: string,
    wasNewWord: boolean
  ): AppDataState => {
    const today = getTodayKey();
    const baseProgress =
      prev.dailyProgress.date === today
        ? prev.dailyProgress
        : createEmptyDailyProgress(today);

    const reviewedWordIds = baseProgress.reviewedWordIds.includes(wordId)
      ? baseProgress.reviewedWordIds
      : [...baseProgress.reviewedWordIds, wordId];

    const existingNewIds = baseProgress.newWordIds ?? [];
    const newWordIds =
      wasNewWord && !existingNewIds.includes(wordId)
        ? [...existingNewIds, wordId]
        : existingNewIds;

    const checkInDates = prev.checkInDates.includes(today)
      ? prev.checkInDates
      : [...prev.checkInDates, today];

    return {
      ...prev,
      checkInDates,
      dailyProgress: {
        ...baseProgress,
        reviewedCount: baseProgress.reviewedCount + 1,
        reviewedWordIds,
        newWordIds
      }
    };
  };

  const handleRateWord = (wordId: string, rating: ReviewRating) => {
    const now = Date.now();
    setState((prev) => {
      const target = prev.words.find((w) => w.id === wordId);
      const wasNewWord = target?.status === 'new';
      const updatedWords = prev.words.map((w) =>
        w.id === wordId ? applySm2Review(w, rating, now) : w
      );
      return withTodayCheckIn({ ...prev, words: updatedWords }, wordId, wasNewWord);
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
      const existingIdx = prev.words.findIndex(
        (w) => w.word.toLowerCase() === wordData.word.toLowerCase()
      );
      if (existingIdx !== -1) {
        const existing = prev.words[existingIdx];
        if (existing.source === 'ielts' && existing.status === 'new') {
          const promoted: WordItem = {
            ...existing,
            source: 'reader',
            nextReviewAt: now,
            example: wordData.example || existing.example,
            mnemonic: wordData.mnemonic || existing.mnemonic
          };
          const remaining = prev.words.filter((_, i) => i !== existingIdx);
          return {
            ...prev,
            words: [promoted, ...remaining]
          };
        }
        return prev;
      }

      const newWord: WordItem = {
        id: `reader-${now}`,
        word: wordData.word,
        phonetic: wordData.phonetic,
        partOfSpeech: wordData.partOfSpeech,
        meaning: wordData.meaning,
        example: wordData.example,
        exampleCn: '',
        mnemonic: wordData.mnemonic ?? '来自外刊精读或查词收藏。',
        status: 'new',
        repetitions: 0,
        interval: 0,
        easeFactor: 2.5,
        nextReviewAt: now,
        wrongCount: 0,
        createdAt: now,
        source: 'reader',
        letter: wordData.word[0]?.toUpperCase()
      };
      return {
        ...prev,
        words: [newWord, ...prev.words]
      };
    });
  };

  const handleAddTranslationHistory = (item: TranslationHistoryItem) => {
    setState((prev) => {
      const current = prev.translationHistory ?? [];
      const filtered = current.filter(
        (h) => h.query.toLowerCase() !== item.query.toLowerCase()
      );
      const nextHistory = [item, ...filtered].slice(0, 10);
      saveTranslateHistoryToLocal(nextHistory);
      return {
        ...prev,
        translationHistory: nextHistory
      };
    });
  };

  const handleClearTranslationHistory = () => {
    saveTranslateHistoryToLocal([]);
    setState((prev) => ({
      ...prev,
      translationHistory: []
    }));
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

  const handleUpdateDailyNewLimit = (dailyNewLimit: number) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, dailyNewLimit }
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
    if (imported.words.some((w) => w.source === 'ielts')) {
      setIeltsSyncStatus('ready');
    }
  };

  const handleResetDefault = () => {
    setState(getDefaultAppState());
    void syncIeltsVocab();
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
                <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-indigo-600">
                  <span>LexiFlow</span>
                  {ieltsSyncStatus === 'syncing' && (
                    <span className="rounded-full bg-indigo-50 px-1.5 py-0.5 text-[9px] font-medium text-indigo-500">
                      同步词库中...
                    </span>
                  )}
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
              dailyNewLimit={state.settings.dailyNewLimit}
              dailyProgress={state.dailyProgress}
              onRateWord={handleRateWord}
              onUpdateDailyNewLimit={handleUpdateDailyNewLimit}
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

          {activeTab === 'translate' && (
            <TranslateTab
              words={state.words}
              history={state.translationHistory ?? []}
              accent={state.settings.accent}
              rate={state.settings.rate}
              onSaveWordToVocab={handleAddWordFromReader}
              onAddHistory={handleAddTranslationHistory}
              onClearHistory={handleClearTranslationHistory}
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
              ieltsSyncStatus={ieltsSyncStatus}
              onSyncIeltsVocab={syncIeltsVocab}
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
