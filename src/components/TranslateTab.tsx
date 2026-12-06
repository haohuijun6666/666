import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  Clock,
  Copy,
  Globe2,
  History,
  Languages,
  Loader2,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  X
} from 'lucide-react';
import {
  SentenceTranslationResult,
  SpeechAccent,
  SpeechRate,
  TranslationHistoryItem,
  WordItem,
  WordLookupResult
} from '../types';
import { speakText } from '../utils/speech';
import {
  detectLangPair,
  isSingleEnglishWord,
  lookupWordSmart,
  translateWithMyMemory
} from '../utils/translateApi';

interface TranslateTabProps {
  words: WordItem[];
  history: TranslationHistoryItem[];
  accent: SpeechAccent;
  rate: SpeechRate;
  onSaveWordToVocab: (wordData: {
    word: string;
    phonetic: string;
    partOfSpeech: string;
    meaning: string;
    example: string;
    mnemonic?: string;
  }) => void;
  onAddHistory: (item: TranslationHistoryItem) => void;
  onClearHistory: () => void;
}

export const TranslateTab: React.FC<TranslateTabProps> = ({
  words,
  history,
  accent,
  rate,
  onSaveWordToVocab,
  onAddHistory,
  onClearHistory
}) => {
  const [input, setInput] = useState('');
  const [manualPair, setManualPair] = useState<'auto' | 'en|zh-CN' | 'zh-CN|en'>('auto');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wordResult, setWordResult] = useState<WordLookupResult | null>(null);
  const [sentenceResult, setSentenceResult] = useState<SentenceTranslationResult | null>(
    null
  );
  const [copied, setCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const detectedIsWord = useMemo(() => isSingleEnglishWord(input), [input]);
  const effectivePair = useMemo(() => {
    if (manualPair !== 'auto') return manualPair;
    return detectLangPair(input);
  }, [input, manualPair]);

  const savedWordEntry = useMemo(() => {
    if (!wordResult) return null;
    return words.find(
      (w) => w.word.toLowerCase() === wordResult.word.toLowerCase()
    );
  }, [wordResult, words]);

  const isInPriorityBook = Boolean(
    savedWordEntry &&
      (savedWordEntry.source !== 'ielts' || savedWordEntry.status !== 'new')
  );

  const playWordAudio = (text: string, audioUrl?: string) => {
    if (audioUrl) {
      try {
        audioRef.current?.pause();
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        void audio.play().catch(() => {
          speakText(text, accent, rate);
        });
        return;
      } catch {
        // Fallback to Web Speech API
      }
    }
    speakText(text, accent, rate);
  };

  const speakChineseOrEnglish = (text: string, isChinese: boolean) => {
    if (isChinese && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      u.rate = rate;
      window.speechSynthesis.speak(u);
      return;
    }
    speakText(text, accent, rate);
  };

  const handleSearch = async (e?: React.FormEvent, overrideText?: string) => {
    e?.preventDefault();
    const text = (overrideText ?? input).trim();
    if (!text) return;

    setLoading(true);
    setError(null);
    setCopied(false);

    try {
      if (isSingleEnglishWord(text) && manualPair === 'auto') {
        const res = await lookupWordSmart(text, words);
        setWordResult(res);
        setSentenceResult(null);
        onAddHistory({
          id: `hist-${Date.now()}`,
          query: res.word,
          mode: 'word',
          preview: `${res.phonetic} ${res.meaningCn}`,
          timestamp: Date.now(),
          wordResult: res
        });
      } else {
        const pair = manualPair === 'auto' ? detectLangPair(text) : manualPair;
        const res = await translateWithMyMemory(text, pair);
        setSentenceResult(res);
        setWordResult(null);
        onAddHistory({
          id: `hist-${Date.now()}`,
          query: text,
          mode: 'sentence',
          preview: res.translatedText,
          timestamp: Date.now(),
          sentenceResult: res
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '查询失败，请检查网络连接');
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreHistory = (item: TranslationHistoryItem) => {
    setInput(item.query);
    setError(null);
    setCopied(false);
    if (item.mode === 'word' && item.wordResult) {
      setWordResult(item.wordResult);
      setSentenceResult(null);
    } else if (item.mode === 'sentence' && item.sentenceResult) {
      setSentenceResult(item.sentenceResult);
      setWordResult(null);
    } else {
      void handleSearch(undefined, item.query);
    }
  };

  const handleCopyTranslation = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy via temporary textarea
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSaveWord = () => {
    if (!wordResult) return;
    onSaveWordToVocab({
      word: wordResult.word.toLowerCase(),
      phonetic: wordResult.phonetic,
      partOfSpeech: wordResult.partOfSpeech,
      meaning: wordResult.meaningCn,
      example: wordResult.example,
      mnemonic: wordResult.mnemonic
    });
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Smart Input Card */}
      <form
        onSubmit={(e) => void handleSearch(e)}
        className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-soft"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Languages className="h-4 w-4 text-indigo-600" />
            <span>
              {input.trim()
                ? detectedIsWord && manualPair === 'auto'
                  ? '单词精查模式'
                  : effectivePair === 'zh-CN|en'
                    ? '长句翻译 · 中 → 英'
                    : '长句翻译 · 英 → 中'
                : '智能查词与中英互译'}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              setManualPair((prev) =>
                prev === 'auto'
                  ? 'en|zh-CN'
                  : prev === 'en|zh-CN'
                    ? 'zh-CN|en'
                    : 'auto'
              )
            }
            className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition active:scale-95"
          >
            <ArrowLeftRight className="h-3 w-3 text-indigo-600" />
            {manualPair === 'auto'
              ? '自动识别'
              : manualPair === 'en|zh-CN'
                ? '强制英译中'
                : '强制中译英'}
          </button>
        </div>

        <div className="relative">
          <textarea
            rows={3}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void handleSearch();
              }
            }}
            placeholder="输入英文单词（如 pragmatic）查释义，或粘贴英文长句 / 中文自动翻译..."
            className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50/70 p-3 pr-9 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          {input && (
            <button
              type="button"
              onClick={() => {
                setInput('');
                setError(null);
              }}
              className="absolute right-2.5 top-2.5 rounded-full bg-slate-200/70 p-1 text-slate-500 hover:text-slate-700"
              aria-label="清空输入"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {['resilient', 'unassailable', 'Sustainable growth requires patience.'].map(
              (sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setInput(sample);
                    setManualPair('auto');
                    void handleSearch(undefined, sample);
                  }}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {sample.length > 16 ? '例句试译' : sample}
                </button>
              )
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex shrink-0 items-center gap-1.5 rounded-2xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                查询中
              </>
            ) : (
              <>
                <Search className="h-3.5 w-3.5" />
                查询 / 翻译
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error Message */}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Word Lookup Result */}
      {wordResult && (
        <div className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-extrabold text-slate-900">
                  {wordResult.word}
                </h2>
                <span className="rounded-lg bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                  {wordResult.partOfSpeech}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    wordResult.source === 'local'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-sky-50 text-sky-700'
                  }`}
                >
                  <Globe2 className="h-3 w-3" />
                  {wordResult.source === 'local' ? '本地雅思词库' : 'Free Dictionary'}
                </span>
              </div>
              <p className="mt-1 font-mono text-sm text-slate-500">{wordResult.phonetic}</p>
            </div>

            <button
              type="button"
              onClick={() => playWordAudio(wordResult.word, wordResult.audioUrl)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition active:scale-95"
              aria-label="朗读单词"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>

          {/* Chinese Meaning */}
          <div className="rounded-2xl bg-indigo-50/60 px-3.5 py-2.5">
            <div className="text-[11px] font-semibold text-indigo-600">核心释义</div>
            <p className="mt-0.5 text-base font-bold text-slate-900">
              {wordResult.meaningCn}
            </p>
          </div>

          {/* Multi-POS Meanings */}
          <div className="space-y-2.5">
            {wordResult.meanings.map((group, idx) => (
              <div key={`${group.partOfSpeech}-${idx}`} className="space-y-1.5">
                <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                  {group.partOfSpeech}
                </span>
                <ul className="space-y-1.5 pl-1 text-xs leading-relaxed text-slate-700">
                  {group.definitions.map((def, dIdx) => (
                    <li key={dIdx} className="space-y-0.5">
                      <p>
                        <span className="mr-1.5 font-semibold text-indigo-500">
                          {dIdx + 1}.
                        </span>
                        {def.definition}
                      </p>
                      {def.example && (
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-500">
                          <span className="italic">“{def.example}”</span>
                          <button
                            type="button"
                            onClick={() => speakText(def.example!, accent, rate)}
                            className="shrink-0 text-indigo-600"
                            aria-label="朗读例句"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {wordResult.exampleCn && (
            <p className="text-xs text-slate-500">例句译文：{wordResult.exampleCn}</p>
          )}

          {/* Save to Vocab Button */}
          <button
            type="button"
            disabled={isInPriorityBook}
            onClick={handleSaveWord}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold transition active:scale-[0.98] ${
              isInPriorityBook
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-indigo-600 text-white shadow-card'
            }`}
          >
            {isInPriorityBook ? (
              <>
                <BookmarkCheck className="h-4 w-4" />
                已在你的生词本中
              </>
            ) : (
              <>
                <BookmarkPlus className="h-4 w-4" />
                {savedWordEntry ? '加入生词本（优先背诵）' : '一键加入生词本'}
              </>
            )}
          </button>
        </div>
      )}

      {/* Sentence / Paragraph Translation Result */}
      {sentenceResult && (
        <div className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
              <Sparkles className="h-3 w-3" />
              {sentenceResult.langPair === 'en|zh-CN'
                ? 'MyMemory 英译中'
                : 'MyMemory 中译英'}
            </span>
            <span className="text-[11px] text-slate-400">支持长句与段落</span>
          </div>

          <div className="rounded-2xl bg-slate-50 p-3.5">
            <div className="mb-1 text-[11px] font-semibold text-slate-400">原文</div>
            <p className="text-sm leading-relaxed text-slate-700">
              {sentenceResult.sourceText}
            </p>
          </div>

          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3.5">
            <div className="mb-1 text-[11px] font-semibold text-indigo-600">译文</div>
            <p className="text-base font-semibold leading-relaxed text-slate-900">
              {sentenceResult.translatedText}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                speakChineseOrEnglish(
                  sentenceResult.sourceText,
                  sentenceResult.langPair === 'zh-CN|en'
                )
              }
              className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white py-3 text-xs font-semibold text-slate-700 active:scale-95"
            >
              <Volume2 className="h-4 w-4 text-indigo-600" />
              朗读原文
            </button>

            <button
              type="button"
              onClick={() => void handleCopyTranslation(sentenceResult.translatedText)}
              className={`flex items-center justify-center gap-1.5 rounded-2xl py-3 text-xs font-semibold transition active:scale-95 ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-900 text-white'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  已复制译文
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  一键复制译文
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Recent 10 Query History */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <History className="h-4 w-4 text-slate-500" />
            最近查询记录（最多 10 条）
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-rose-600"
            >
              <Trash2 className="h-3 w-3" />
              清空
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-8 text-center text-xs text-slate-400">
            暂无查词或翻译历史记录
          </div>
        ) : (
          <div className="space-y-2">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleRestoreHistory(item)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-left transition hover:border-indigo-200 active:scale-[0.99]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        item.mode === 'word'
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {item.mode === 'word' ? '单词' : '翻译'}
                    </span>
                    <span className="truncate text-sm font-bold text-slate-900">
                      {item.query}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {item.preview}
                  </p>
                </div>
                <Clock className="h-3.5 w-3.5 shrink-0 text-slate-300" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
