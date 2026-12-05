import React, { useMemo, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  Clock,
  FilePlus2,
  Square,
  Trash2,
  Volume2,
  X
} from 'lucide-react';
import { BUILTIN_ARTICLES, READER_DICTIONARY } from '../data/articles';
import {
  Article,
  DictionaryEntry,
  SpeechAccent,
  SpeechRate,
  WordItem
} from '../types';
import { speakText, stopSpeaking } from '../utils/speech';

interface ReadTabProps {
  words: WordItem[];
  customArticles: Article[];
  accent: SpeechAccent;
  rate: SpeechRate;
  onAddWord: (wordData: {
    word: string;
    phonetic: string;
    partOfSpeech: string;
    meaning: string;
    example: string;
    mnemonic?: string;
  }) => void;
  onAddCustomArticle: (article: Article) => void;
  onDeleteCustomArticle: (articleId: string) => void;
}

interface SelectedWordInfo {
  cleanWord: string;
  sentence: string;
  entry: DictionaryEntry | null;
}

function lookupWord(cleanWord: string, vocabWords: WordItem[]): DictionaryEntry | null {
  const lower = cleanWord.toLowerCase();

  // 1. Check user's vocab book first
  const inVocab = vocabWords.find((w) => w.word.toLowerCase() === lower);
  if (inVocab) {
    return {
      word: inVocab.word,
      phonetic: inVocab.phonetic,
      partOfSpeech: inVocab.partOfSpeech,
      meaning: inVocab.meaning,
      mnemonic: inVocab.mnemonic
    };
  }

  // 2. Check built-in reader dictionary
  if (READER_DICTIONARY[lower]) {
    return READER_DICTIONARY[lower];
  }

  // 3. Simple lemma fallback (plural / past / -ing)
  const candidates = [
    lower.replace(/ies$/, 'y'),
    lower.replace(/es$/, ''),
    lower.replace(/s$/, ''),
    lower.replace(/ied$/, 'y'),
    lower.replace(/ed$/, 'e'),
    lower.replace(/ed$/, ''),
    lower.replace(/d$/, ''),
    lower.replace(/ing$/, ''),
    lower.replace(/ing$/, 'e')
  ];
  for (const candidate of candidates) {
    const matchedVocab = vocabWords.find((w) => w.word.toLowerCase() === candidate);
    if (matchedVocab) {
      return {
        word: matchedVocab.word,
        phonetic: matchedVocab.phonetic,
        partOfSpeech: matchedVocab.partOfSpeech,
        meaning: matchedVocab.meaning,
        mnemonic: matchedVocab.mnemonic
      };
    }
    if (READER_DICTIONARY[candidate]) {
      return READER_DICTIONARY[candidate];
    }
  }

  return null;
}

function extractSentence(paragraph: string, targetWord: string): string {
  const sentences = paragraph.match(/[^.!?]+[.!?]+/g) ?? [paragraph];
  const lower = targetWord.toLowerCase();
  const found = sentences.find((s) => s.toLowerCase().includes(lower));
  return (found ?? paragraph).trim();
}

export const ReadTab: React.FC<ReadTabProps> = ({
  words,
  customArticles,
  accent,
  rate,
  onAddWord,
  onAddCustomArticle,
  onDeleteCustomArticle
}) => {
  const allArticles = useMemo(
    () => [...customArticles, ...BUILTIN_ARTICLES],
    [customArticles]
  );
  const [activeArticleId, setActiveArticleId] = useState<string>(allArticles[0]?.id ?? '');
  const [selectedInfo, setSelectedInfo] = useState<SelectedWordInfo | null>(null);
  const [customMeaning, setCustomMeaning] = useState('');
  const [isReadingFull, setIsReadingFull] = useState(false);

  // Custom article composer state
  const [showComposer, setShowComposer] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');

  const activeArticle =
    allArticles.find((a) => a.id === activeArticleId) ?? allArticles[0];

  const vocabSet = useMemo(
    () => new Set(words.map((w) => w.word.toLowerCase())),
    [words]
  );

  const handleTapWord = (rawToken: string, paragraph: string) => {
    const cleaned = rawToken.replace(/^[^a-zA-Z]+|[^a-zA-Z-]+$/g, '');
    if (!cleaned || cleaned.length < 2) return;

    const entry = lookupWord(cleaned, words);
    const sentence = extractSentence(paragraph, cleaned);

    setSelectedInfo({
      cleanWord: entry?.word ?? cleaned,
      sentence,
      entry
    });
    setCustomMeaning(entry?.meaning ?? '');
    speakText(cleaned, accent, rate);
  };

  const toggleFullReading = () => {
    if (!activeArticle) return;
    if (isReadingFull) {
      stopSpeaking();
      setIsReadingFull(false);
      return;
    }
    const text = `${activeArticle.title}. ${activeArticle.paragraphs.join(' ')}`;
    speakText(text, accent, rate, {
      onStart: () => setIsReadingFull(true),
      onEnd: () => setIsReadingFull(false),
      onError: () => setIsReadingFull(false)
    });
  };

  const handleSaveCustomArticle = (e: React.FormEvent) => {
    e.preventDefault();
    const paragraphs = draftBody
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (!draftTitle.trim() || paragraphs.length === 0) return;

    const wordCount = draftBody.trim().split(/\s+/).length;
    const newArticle: Article = {
      id: `custom-${Date.now()}`,
      title: draftTitle.trim(),
      category: '自定义',
      level: '自定义',
      readMinutes: Math.max(1, Math.round(wordCount / 140)),
      summary: '用户导入的自定义英文阅读短文，点击任意单词即可查词并加入生词本。',
      paragraphs,
      isCustom: true
    };
    onAddCustomArticle(newArticle);
    setActiveArticleId(newArticle.id);
    setDraftTitle('');
    setDraftBody('');
    setShowComposer(false);
  };

  const isSelectedSaved = selectedInfo
    ? vocabSet.has(selectedInfo.cleanWord.toLowerCase())
    : false;

  const handleAddToVocab = () => {
    if (!selectedInfo) return;
    const meaning = customMeaning.trim() || selectedInfo.entry?.meaning || '自定义生词（待补充释义）';
    onAddWord({
      word: selectedInfo.cleanWord.toLowerCase(),
      phonetic: selectedInfo.entry?.phonetic ?? '/.../',
      partOfSpeech: selectedInfo.entry?.partOfSpeech ?? 'vocab',
      meaning,
      example: selectedInfo.sentence,
      mnemonic: selectedInfo.entry?.mnemonic ?? '来自语境阅读划词收藏。'
    });
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Horizontal Article Selector + Paste Button */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setShowComposer(true)}
          className="flex shrink-0 items-center gap-1.5 rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/70 px-3 py-2 text-xs font-semibold text-indigo-700 transition active:scale-95"
        >
          <FilePlus2 className="h-3.5 w-3.5" />
          粘贴短文
        </button>

        {allArticles.map((art) => {
          const isActive = art.id === activeArticle?.id;
          return (
            <button
              key={art.id}
              type="button"
              onClick={() => {
                stopSpeaking();
                setIsReadingFull(false);
                setActiveArticleId(art.id);
                setSelectedInfo(null);
              }}
              className={`shrink-0 rounded-2xl px-3.5 py-2 text-left text-xs transition active:scale-95 ${
                isActive
                  ? 'bg-slate-900 font-semibold text-white shadow-sm'
                  : 'border border-slate-200 bg-white font-medium text-slate-600'
              }`}
            >
              <span className="mr-1.5 opacity-75">[{art.category}]</span>
              <span className="max-w-[130px] truncate align-bottom inline-block">
                {art.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Article Reader Card */}
      {activeArticle && (
        <article className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                {activeArticle.category}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                {activeArticle.level}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-slate-400">
                <Clock className="h-3 w-3" />
                {activeArticle.readMinutes} min
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {activeArticle.isCustom && (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setIsReadingFull(false);
                    setSelectedInfo(null);
                    onDeleteCustomArticle(activeArticle.id);
                  }}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="删除自定义文章"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={toggleFullReading}
                className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                  isReadingFull
                    ? 'bg-rose-50 text-rose-600'
                    : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                {isReadingFull ? (
                  <>
                    <Square className="h-3 w-3 fill-current" />
                    停止
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    朗读全文
                  </>
                )}
              </button>
            </div>
          </div>

          <h2 className="mt-3 text-xl font-bold leading-snug text-slate-900">
            {activeArticle.title}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            {activeArticle.summary}
          </p>

          <div className="my-4 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
            轻点文中任意英文单词，即可在底部查看释义、听发音并加入生词本（带淡色下划线的词已在你的词库中）。
          </div>

          <div className="space-y-4 text-[16px] leading-[1.85] text-slate-800">
            {activeArticle.paragraphs.map((para, pIdx) => (
              <p key={pIdx} className="select-none">
                {para.split(/(\s+)/).map((token, tIdx) => {
                  if (/^\s+$/.test(token)) return token;
                  const clean = token.replace(/^[^a-zA-Z]+|[^a-zA-Z-]+$/g, '').toLowerCase();
                  const isKnown = clean.length > 1 && (vocabSet.has(clean) || Boolean(READER_DICTIONARY[clean]));
                  const inUserVocab = clean.length > 1 && vocabSet.has(clean);
                  const isSelected =
                    selectedInfo &&
                    clean &&
                    (selectedInfo.cleanWord.toLowerCase() === clean ||
                      token.toLowerCase().includes(selectedInfo.cleanWord.toLowerCase()));

                  return (
                    <span
                      key={`${pIdx}-${tIdx}`}
                      onClick={() => handleTapWord(token, para)}
                      className={`inline-block cursor-pointer rounded-md px-0.5 transition active:scale-95 ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : inUserVocab
                            ? 'border-b-2 border-indigo-300/80 hover:bg-indigo-50'
                            : isKnown
                              ? 'border-b border-dotted border-slate-300 hover:bg-slate-100'
                              : 'hover:bg-slate-100'
                      }`}
                    >
                      {token}
                    </span>
                  );
                })}
              </p>
            ))}
          </div>
        </article>
      )}

      {/* Bottom Tap-to-Lookup Drawer */}
      {selectedInfo && (
        <div
          className="fixed left-0 right-0 z-40 px-3"
          style={{ bottom: 'calc(4.25rem + env(safe-area-inset-bottom))' }}
        >
          <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-xl font-extrabold text-slate-900">
                    {selectedInfo.cleanWord}
                  </h3>
                  {selectedInfo.entry?.partOfSpeech && (
                    <span className="text-xs font-semibold text-indigo-600">
                      {selectedInfo.entry.partOfSpeech}
                    </span>
                  )}
                  {selectedInfo.entry?.phonetic && (
                    <span className="font-mono text-xs text-slate-400">
                      {selectedInfo.entry.phonetic}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => speakText(selectedInfo.cleanWord, accent, rate)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 transition active:scale-95"
                  aria-label="朗读单词"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedInfo(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition active:scale-95"
                  aria-label="关闭释义卡片"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {selectedInfo.entry ? (
              <p className="mt-2 text-base font-bold text-slate-800">
                {selectedInfo.entry.meaning}
              </p>
            ) : (
              <div className="mt-2">
                <label className="block text-[11px] font-medium text-slate-400">
                  内置词典暂无此词，可输入自定义中文释义后收藏：
                </label>
                <input
                  type="text"
                  value={customMeaning}
                  onChange={(e) => setCustomMeaning(e.target.value)}
                  placeholder="输入中文释义（如：敏捷的；高效的）"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            )}

            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-2xl bg-slate-50 px-3 py-2">
              <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                “{selectedInfo.sentence}”
              </p>
              <button
                type="button"
                onClick={() => speakText(selectedInfo.sentence, accent, rate)}
                className="shrink-0 rounded-xl bg-white px-2.5 py-1.5 text-[11px] font-semibold text-indigo-600 shadow-sm active:scale-95"
              >
                读例句
              </button>
            </div>

            <button
              type="button"
              disabled={isSelectedSaved}
              onClick={handleAddToVocab}
              className={`mt-3 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold transition active:scale-[0.98] ${
                isSelectedSaved
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-indigo-600 text-white shadow-card'
              }`}
            >
              {isSelectedSaved ? (
                <>
                  <BookmarkCheck className="h-4 w-4" />
                  已在生词本中
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4" />
                  一键加入生词本（附带当前例句）
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Paste Custom Article Modal */}
      {showComposer && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 backdrop-blur-sm sm:items-center">
          <form
            onSubmit={handleSaveCustomArticle}
            className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
            style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">导入自定义英文短文</h3>
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="rounded-full bg-slate-100 p-1.5 text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600">文章标题</label>
                <input
                  type="text"
                  required
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="例如：My Daily Tech Briefing"
                  className="mt-1 w-full rounded-2xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">英文正文（支持多段落）</label>
                <textarea
                  required
                  rows={6}
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  placeholder="在这里粘贴英文新闻、邮件或博客段落..."
                  className="mt-1 w-full rounded-2xl border border-slate-200 px-3.5 py-2.5 text-sm leading-relaxed focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-4 w-full rounded-2xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-card transition active:scale-[0.98]"
            >
              保存并开始划词阅读
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
