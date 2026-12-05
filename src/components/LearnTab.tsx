import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Flame,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Volume2
} from 'lucide-react';
import {
  DailyProgress,
  IeltsCategory,
  ReviewRating,
  SpeechAccent,
  SpeechRate,
  WordItem
} from '../types';
import { formatIntervalLabel, getLearnQueue } from '../utils/sm2';
import { speakText } from '../utils/speech';

interface LearnTabProps {
  words: WordItem[];
  accent: SpeechAccent;
  rate: SpeechRate;
  dailyGoal: number;
  dailyNewLimit: number;
  dailyProgress: DailyProgress;
  onRateWord: (wordId: string, rating: ReviewRating) => void;
  onUpdateDailyNewLimit: (limit: number) => void;
  onGoToQuiz: () => void;
}

const NEW_LIMIT_OPTIONS = [20, 50, 100];

const CATEGORY_LABELS: Record<IeltsCategory, string> = {
  ielts_core: '雅思核心',
  ielts_academic: '雅思学术',
  ielts_advanced: '雅思高阶'
};

export const LearnTab: React.FC<LearnTabProps> = ({
  words,
  accent,
  rate,
  dailyGoal,
  dailyNewLimit,
  dailyProgress,
  onRateWord,
  onUpdateDailyNewLimit,
  onGoToQuiz
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [practiceAllMode, setPracticeAllMode] = useState(false);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [tickNow, setTickNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setTickNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const newWordsTodayCount = dailyProgress.newWordIds?.length ?? 0;

  const dueQueue = useMemo(
    () =>
      getLearnQueue(words, tickNow, {
        dailyNewLimit,
        newWordsTodayCount
      }),
    [words, tickNow, dailyNewLimit, newWordsTodayCount]
  );

  const coolingDownCount = useMemo(
    () =>
      words.filter(
        (w) => w.nextReviewAt > tickNow && w.nextReviewAt - tickNow <= 15 * 60 * 1000
      ).length,
    [words, tickNow]
  );

  const totalRemainingNew = useMemo(
    () => words.filter((w) => w.status === 'new').length,
    [words]
  );

  const currentWord = useMemo(() => {
    if (practiceAllMode && words.length > 0) {
      return words[practiceIndex % words.length];
    }
    return dueQueue[0] ?? null;
  }, [dueQueue, practiceAllMode, practiceIndex, words]);

  useEffect(() => {
    setIsFlipped(false);
  }, [currentWord?.id]);

  const handleSpeak = (e: React.MouseEvent, text: string, key: string) => {
    e.stopPropagation();
    speakText(text, accent, rate, {
      onStart: () => setSpeakingId(key),
      onEnd: () => setSpeakingId(null),
      onError: () => setSpeakingId(null)
    });
  };

  const handleRate = (rating: ReviewRating) => {
    if (!currentWord) return;
    onRateWord(currentWord.id, rating);
    setIsFlipped(false);
    if (practiceAllMode) {
      setPracticeIndex((prev) => prev + 1);
    }
  };

  const progressPct = Math.min(
    100,
    Math.round((dailyProgress.reviewedCount / Math.max(1, dailyGoal)) * 100)
  );

  const previewNextGood = currentWord
    ? currentWord.repetitions === 0
      ? 1
      : currentWord.repetitions === 1
        ? 6
        : Math.max(2, Math.round(currentWord.interval * currentWord.easeFactor))
    : 1;

  if (!currentWord) {
    const reachedNewCap = newWordsTodayCount >= dailyNewLimit && totalRemainingNew > 0;

    return (
      <div className="flex flex-col items-center justify-center px-2 py-8 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600 shadow-soft">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">今日待复习词卡已清空！</h2>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-500">
          你今天已学习 <span className="font-semibold text-indigo-600">{dailyProgress.reviewedCount}</span> 次词汇
          （新词 {newWordsTodayCount}/{dailyNewLimit}）。
        </p>

        {reachedNewCap && (
          <div className="mt-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-2.5 text-xs text-indigo-700">
            已达到今日新词上限（{dailyNewLimit} 词），避免一次记忆过载。若精力充沛可调高上限继续：
            <div className="mt-2 flex justify-center gap-2">
              {NEW_LIMIT_OPTIONS.map((limit) => (
                <button
                  key={limit}
                  type="button"
                  onClick={() => onUpdateDailyNewLimit(limit)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    dailyNewLimit === limit
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-indigo-600 shadow-sm'
                  }`}
                >
                  {limit} 词/天
                </button>
              ))}
            </div>
          </div>
        )}

        {coolingDownCount > 0 && (
          <p className="mt-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
            另有 {coolingDownCount} 个刚标记「不认识」的词将在 2 分钟内自动回到队列
          </p>
        )}

        <div className="mt-6 grid w-full grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setPracticeAllMode(true);
              setPracticeIndex(0);
            }}
            className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition active:scale-95"
          >
            <RotateCcw className="h-4 w-4 text-indigo-600" />
            自由复习全部
          </button>
          <button
            type="button"
            onClick={onGoToQuiz}
            className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3.5 text-sm font-semibold text-white shadow-card transition active:scale-95"
          >
            <Sparkles className="h-4 w-4" />
            去随身测验
          </button>
        </div>
      </div>
    );
  }

  const statusBadge =
    currentWord.wrongCount > 0
      ? { text: `错题优先 · 错${currentWord.wrongCount}次`, cls: 'bg-rose-50 text-rose-600 border-rose-200' }
      : currentWord.status === 'mastered'
        ? { text: '已掌握巩固', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
        : currentWord.status === 'learning'
          ? { text: '学习中', cls: 'bg-amber-50 text-amber-700 border-amber-200' }
          : { text: '新词', cls: 'bg-indigo-50 text-indigo-600 border-indigo-200' };

  return (
    <div className="flex min-h-[calc(100dvh-165px)] flex-col justify-between gap-3.5">
      {/* Top Progress, Daily New Cap & Queue Info */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <span className="flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            今日进度 {dailyProgress.reviewedCount}/{dailyGoal} · 新词 {newWordsTodayCount}/{dailyNewLimit}
          </span>
          <span>
            {practiceAllMode ? (
              <button
                type="button"
                onClick={() => setPracticeAllMode(false)}
                className="font-semibold text-indigo-600"
              >
                自由复习 {practiceIndex + 1}/{words.length} · 退出
              </button>
            ) : (
              <>今日队列：<strong className="text-slate-800">{dueQueue.length}</strong> 词</>
            )}
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Daily New Limit Selector */}
        <div className="flex items-center justify-between rounded-2xl bg-white px-3 py-1.5 text-[11px] shadow-sm border border-slate-200/60">
          <span className="font-medium text-slate-500">每日新词上限</span>
          <div className="flex items-center gap-1">
            {NEW_LIMIT_OPTIONS.map((limit) => (
              <button
                key={limit}
                type="button"
                onClick={() => onUpdateDailyNewLimit(limit)}
                className={`rounded-full px-2.5 py-0.5 font-semibold transition ${
                  dailyNewLimit === limit
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {limit} 词
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Flashcard */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsFlipped((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsFlipped((prev) => !prev);
          }
        }}
        className="group relative flex flex-1 cursor-pointer flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card transition active:scale-[0.99]"
      >
        {/* Card Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge.cls}`}>
              {statusBadge.text}
            </span>
            {currentWord.category && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                {CATEGORY_LABELS[currentWord.category]}
              </span>
            )}
          </div>
          <span className="text-[11px] font-medium text-slate-400">
            {isFlipped ? '点击翻回正面' : '轻触卡片翻转'}
          </span>
        </div>

        {/* Card Body */}
        {!isFlipped ? (
          <div className="my-auto flex flex-col items-center py-6 text-center">
            <span className="mb-2 rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
              {currentWord.partOfSpeech}
            </span>
            <h1 className="break-words text-4xl font-extrabold tracking-tight text-slate-900">
              {currentWord.word}
            </h1>
            <p className="mt-2 font-mono text-sm text-slate-500">{currentWord.phonetic}</p>

            <button
              type="button"
              onClick={(e) => handleSpeak(e, currentWord.word, 'word')}
              className={`mt-6 flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold transition active:scale-95 ${
                speakingId === 'word'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
              }`}
            >
              <Volume2 className="h-4 w-4" />
              <span>{speakingId === 'word' ? '正在朗读...' : '朗读单词'}</span>
            </button>
          </div>
        ) : (
          <div className="my-auto space-y-4 py-3 text-left">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-baseline gap-2">
                  <h2 className="text-2xl font-bold text-slate-900">{currentWord.word}</h2>
                  <span className="text-xs font-semibold text-indigo-600">
                    {currentWord.partOfSpeech}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-xs text-slate-400">{currentWord.phonetic}</p>
              </div>
              <button
                type="button"
                onClick={(e) => handleSpeak(e, currentWord.word, 'word-back')}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition active:scale-95"
                aria-label="朗读单词"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>

            {/* Meaning */}
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                核心释义
              </div>
              <p className="mt-1 text-lg font-bold text-slate-900">{currentWord.meaning}</p>
            </div>

            {/* Example Sentence */}
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400">实用例句</span>
                <button
                  type="button"
                  onClick={(e) => handleSpeak(e, currentWord.example, 'example')}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition active:scale-95 ${
                    speakingId === 'example'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-indigo-600 shadow-sm'
                  }`}
                >
                  <Volume2 className="h-3 w-3" />
                  听例句
                </button>
              </div>
              <p className="text-sm font-medium leading-relaxed text-slate-800">
                {currentWord.example}
              </p>
              {currentWord.exampleCn && (
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {currentWord.exampleCn}
                </p>
              )}
            </div>

            {/* Mnemonic */}
            {currentWord.mnemonic && (
              <div className="flex items-start gap-2 rounded-2xl bg-amber-50/80 p-3 text-xs leading-relaxed text-amber-900">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <div>
                  <span className="font-semibold">助记提示：</span>
                  {currentWord.mnemonic}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Card Footer Indicator */}
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>熟练度系数 {currentWord.easeFactor.toFixed(2)}</span>
          <span>已重复 {currentWord.repetitions} 次</span>
        </div>
      </div>

      {/* Bottom One-Hand Action Zone */}
      {!isFlipped ? (
        <button
          type="button"
          onClick={() => setIsFlipped(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-4 text-base font-semibold text-white shadow-card transition active:scale-[0.98]"
        >
          <Eye className="h-5 w-5" />
          点击查看释义与例句
        </button>
      ) : (
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => handleRate('again')}
            className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 py-3 text-rose-700 transition active:scale-95"
          >
            <span className="text-sm font-bold">不认识</span>
            <span className="mt-0.5 text-[10px] opacity-80">重来 · 2分钟</span>
          </button>

          <button
            type="button"
            onClick={() => handleRate('hard')}
            className="flex flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 py-3 text-amber-800 transition active:scale-95"
          >
            <span className="text-sm font-bold">模糊</span>
            <span className="mt-0.5 text-[10px] opacity-80">稍后复习</span>
          </button>

          <button
            type="button"
            onClick={() => handleRate('good')}
            className="flex flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-600 py-3 text-white shadow-sm transition active:scale-95"
          >
            <span className="text-sm font-bold">认识</span>
            <span className="mt-0.5 text-[10px] text-emerald-100">
              {formatIntervalLabel(previewNextGood)}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
