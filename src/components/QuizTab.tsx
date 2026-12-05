import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Headphones,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle
} from 'lucide-react';
import {
  QuizQuestion,
  QuizType,
  SpeechAccent,
  SpeechRate,
  WordItem
} from '../types';
import { speakText } from '../utils/speech';

interface QuizTabProps {
  words: WordItem[];
  accent: SpeechAccent;
  rate: SpeechRate;
  onRecordQuizAnswer: (wordId: string, isCorrect: boolean) => void;
  onGoToLearn: () => void;
}

type QuizModeFilter = 'mixed' | QuizType;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildClozePrompt(word: WordItem): string {
  const pattern = new RegExp(`\\b${escapeRegExp(word.word)}\\w*`, 'i');
  if (pattern.test(word.example)) {
    return word.example.replace(pattern, '________');
  }
  return `${word.example} (填入与「${word.meaning}」匹配的单词)`;
}

function generateQuizRound(
  words: WordItem[],
  mode: QuizModeFilter,
  count: number = 6
): QuizQuestion[] {
  if (words.length < 4) return [];

  // Prioritize mistakes, learning words, and user/builtin words before unseen IELTS words
  const sorted = [...words].sort((a, b) => {
    if (a.wrongCount !== b.wrongCount) return b.wrongCount - a.wrongCount;
    const rank = (w: WordItem) => {
      if (w.status === 'learning') return 0;
      if (w.status === 'new' && w.source !== 'ielts') return 1;
      if (w.status === 'new') return 2;
      return 3;
    };
    return rank(a) - rank(b);
  });

  const pool = shuffle(sorted.slice(0, Math.min(sorted.length, count * 2))).slice(
    0,
    Math.min(count, sorted.length)
  );

  return pool.map((target, idx) => {
    const qType: QuizType =
      mode === 'mixed' ? (idx % 2 === 0 ? 'listen' : 'cloze') : mode;

    const distractors = shuffle(words.filter((w) => w.id !== target.id)).slice(0, 3);
    const optionsRaw = shuffle([target, ...distractors]);

    if (qType === 'listen') {
      return {
        id: `q-${target.id}-${idx}-${Date.now()}`,
        type: 'listen',
        targetWord: target,
        promptText: '听发音，选择正确的中文释义',
        promptSubtext: target.partOfSpeech,
        options: optionsRaw.map((opt) => ({
          id: opt.id,
          label: opt.meaning,
          isCorrect: opt.id === target.id
        }))
      };
    }

    return {
      id: `q-${target.id}-${idx}-${Date.now()}`,
      type: 'cloze',
      targetWord: target,
      promptText: buildClozePrompt(target),
      promptSubtext: target.exampleCn || target.meaning,
      options: optionsRaw.map((opt) => ({
        id: opt.id,
        label: opt.word,
        isCorrect: opt.id === target.id
      }))
    };
  });
}

export const QuizTab: React.FC<QuizTabProps> = ({
  words,
  accent,
  rate,
  onRecordQuizAnswer,
  onGoToLearn
}) => {
  const [mode, setMode] = useState<QuizModeFilter>('mixed');
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    generateQuizRound(words, 'mixed')
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [wrongWords, setWrongWords] = useState<WordItem[]>([]);
  const [correctCount, setCorrectCount] = useState(0);

  const mistakePoolCount = useMemo(
    () => words.filter((w) => w.wrongCount > 0).length,
    [words]
  );

  const startNewRound = useCallback(
    (nextMode: QuizModeFilter = mode) => {
      setQuestions(generateQuizRound(words, nextMode));
      setCurrentIdx(0);
      setSelectedOptionId(null);
      setWrongWords([]);
      setCorrectCount(0);
    },
    [mode, words]
  );

  const currentQuestion = questions[currentIdx] ?? null;
  const isFinished = questions.length > 0 && currentIdx >= questions.length;

  useEffect(() => {
    if (currentQuestion && currentQuestion.type === 'listen' && !selectedOptionId) {
      speakText(currentQuestion.targetWord.word, accent, rate);
    }
  }, [currentQuestion, selectedOptionId, accent, rate]);

  if (words.length < 4) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-soft">
        <p className="text-base font-bold text-slate-800">词库至少需要 4 个单词才能生成测验</p>
        <p className="mt-2 text-xs text-slate-500">请先在「语境阅读」或「词库统计」中添加单词。</p>
      </div>
    );
  }

  const handleSelectOption = (optId: string, isCorrect: boolean) => {
    if (selectedOptionId || !currentQuestion) return;
    setSelectedOptionId(optId);
    onRecordQuizAnswer(currentQuestion.targetWord.id, isCorrect);

    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
    } else {
      setWrongWords((prev) =>
        prev.some((w) => w.id === currentQuestion.targetWord.id)
          ? prev
          : [...prev, currentQuestion.targetWord]
      );
    }
    speakText(currentQuestion.targetWord.word, accent, rate);
  };

  const handleNext = () => {
    setSelectedOptionId(null);
    setCurrentIdx((prev) => prev + 1);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Mode Selector */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex rounded-2xl bg-slate-200/70 p-1 text-xs font-semibold">
          {(
            [
              { key: 'mixed', label: '智能混合' },
              { key: 'listen', label: '听音选义' },
              { key: 'cloze', label: '例句填空' }
            ] as { key: QuizModeFilter; label: string }[]
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setMode(item.key);
                startNewRound(item.key);
              }}
              className={`rounded-xl px-3 py-1.5 transition ${
                mode === item.key
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {mistakePoolCount > 0 && (
          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-600">
            错题优先 {mistakePoolCount}
          </span>
        )}
      </div>

      {/* Round Finished Summary */}
      {isFinished ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-card">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-3xl bg-indigo-50 text-indigo-600">
            <Sparkles className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">本轮随身测验完成</h2>
          <p className="mt-1 text-sm text-slate-500">
            正确率{' '}
            <strong className="text-indigo-600">
              {Math.round((correctCount / questions.length) * 100)}%
            </strong>{' '}
            ({correctCount}/{questions.length})
          </p>

          {wrongWords.length > 0 ? (
            <div className="mt-5 space-y-2 text-left">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600">
                <AlertCircle className="h-4 w-4" />
                以下错题已标红并加入优先复习队列：
              </div>
              {wrongWords.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50/70 px-3.5 py-2.5"
                >
                  <div>
                    <span className="font-bold text-rose-700">{w.word}</span>
                    <span className="ml-2 text-xs text-slate-600">{w.meaning}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(w.word, accent, rate)}
                    className="rounded-full bg-white p-2 text-rose-600 shadow-sm active:scale-95"
                    aria-label={`朗读 ${w.word}`}
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
              全对通关！所有考察词汇熟练度已提升。
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => startNewRound(mode)}
              className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white py-3.5 text-sm font-semibold text-slate-700 active:scale-95"
            >
              <RotateCcw className="h-4 w-4" />
              再来一轮
            </button>
            <button
              type="button"
              onClick={onGoToLearn}
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-card active:scale-95"
            >
              去巩固复习
            </button>
          </div>
        </div>
      ) : (
        currentQuestion && (
          <div className="space-y-4">
            {/* Progress */}
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>
                第 <strong className="text-slate-900">{currentIdx + 1}</strong> /{' '}
                {questions.length} 题
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                {currentQuestion.type === 'listen' ? '听音选义' : '例句填空'}
              </span>
            </div>

            {/* Question Card */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card">
              {currentQuestion.type === 'listen' ? (
                <div className="flex flex-col items-center py-4 text-center">
                  <button
                    type="button"
                    onClick={() =>
                      speakText(currentQuestion.targetWord.word, accent, rate)
                    }
                    className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg transition hover:bg-indigo-700 active:scale-95"
                    aria-label="播放题目发音"
                  >
                    <Headphones className="h-9 w-9" />
                  </button>
                  <p className="mt-4 text-sm font-semibold text-slate-700">
                    {currentQuestion.promptText}
                  </p>
                  {currentQuestion.promptSubtext && (
                    <span className="mt-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-500">
                      词性提示：{currentQuestion.promptSubtext}
                    </span>
                  )}
                  {selectedOptionId && (
                    <div className="mt-3 rounded-xl bg-indigo-50 px-3 py-1.5 text-sm font-bold text-indigo-700">
                      {currentQuestion.targetWord.word}{' '}
                      <span className="font-mono text-xs font-normal text-indigo-500">
                        {currentQuestion.targetWord.phonetic}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3 py-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-indigo-600">
                      请补全下方例句中的空缺单词
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(currentQuestion.targetWord.example, accent, rate)
                      }
                      className="flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 active:scale-95"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      听整句
                    </button>
                  </div>
                  <p className="text-lg font-semibold leading-relaxed text-slate-900">
                    {currentQuestion.promptText}
                  </p>
                  {currentQuestion.promptSubtext && (
                    <p className="rounded-2xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
                      语境提示：{currentQuestion.promptSubtext}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* 4 Options in Thumb Zone */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const showResult = selectedOptionId !== null;

                let btnStyle =
                  'border-slate-200 bg-white text-slate-800 hover:border-indigo-300';
                if (showResult) {
                  if (opt.isCorrect) {
                    btnStyle =
                      'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold';
                  } else if (isSelected && !opt.isCorrect) {
                    btnStyle =
                      'border-rose-500 bg-rose-50 text-rose-700 font-bold';
                  } else {
                    btnStyle = 'border-slate-100 bg-slate-50 text-slate-400';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={showResult}
                    onClick={() => handleSelectOption(opt.id, opt.isCorrect)}
                    className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-semibold transition active:scale-[0.98] ${btnStyle}`}
                  >
                    <span>{opt.label}</span>
                    {showResult && opt.isCorrect && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    {showResult && isSelected && !opt.isCorrect && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Answer Feedback + Next Button */}
            {selectedOptionId && (
              <div className="space-y-3 pt-1">
                {!currentQuestion.options.find((o) => o.id === selectedOptionId)?.isCorrect && (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                    已将该词标红并降低熟练度，自动加入<strong>优先复习队列</strong>。
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3.5 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98]"
                >
                  <span>{currentIdx + 1 >= questions.length ? '查看测验结果' : '下一题'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
};
