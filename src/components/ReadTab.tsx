import React, { useMemo, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  BookMarked,
  ChevronDown,
  ChevronUp,
  Clock,
  FilePlus2,
  Globe2,
  Loader2,
  Newspaper,
  Sparkles,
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
import { lookupWordSmart, translateWithMyMemory } from '../utils/translateApi';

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

type ArticleGroupFilter = 'all' | 'journal' | 'graded';

function lookupWord(cleanWord: string, vocabWords: WordItem[]): DictionaryEntry | null {
  const lower = cleanWord.toLowerCase();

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

  if (READER_DICTIONARY[lower]) {
    return READER_DICTIONARY[lower];
  }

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

function getSourceBadgeStyle(sourceName?: string): string {
  switch (sourceName) {
    case 'The Economist':
      return 'bg-rose-600 text-white';
    case 'Financial Times':
      return 'bg-amber-100 text-amber-900 border border-amber-300';
    case 'The New York Times':
      return 'bg-slate-900 text-white';
    case 'Bloomberg Businessweek':
      return 'bg-indigo-700 text-white';
    case 'Nature':
      return 'bg-emerald-700 text-white';
    default:
      return 'bg-indigo-50 text-indigo-700';
  }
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
  const [groupFilter, setGroupFilter] = useState<ArticleGroupFilter>('all');

  const allArticles = useMemo(() => {
    const base = [...customArticles, ...BUILTIN_ARTICLES];
    if (groupFilter === 'journal') {
      return base.filter((a) => a.id.startsWith('journal-'));
    }
    if (groupFilter === 'graded') {
      return base.filter((a) => !a.id.startsWith('journal-'));
    }
    return base;
  }, [customArticles, groupFilter]);

  const [activeArticleId, setActiveArticleId] = useState<string>(
    allArticles[0]?.id ?? ''
  );
  const [selectedInfo, setSelectedInfo] = useState<SelectedWordInfo | null>(null);
  const [customMeaning, setCustomMeaning] = useState('');
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [isReadingFull, setIsReadingFull] = useState(false);

  // Paragraph translation toggles & dynamic custom-article translations
  const [openTransMap, setOpenTransMap] = useState<Record<string, boolean>>({});
  const [dynamicTransMap, setDynamicTransMap] = useState<Record<string, string>>({});
  const [translatingKey, setTranslatingKey] = useState<string | null>(null);
  const [showStudyNotes, setShowStudyNotes] = useState(true);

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

  // Map of priority/saved words (excludes untouched 8,500 IELTS new words so underlines stay meaningful)
  const activeVocabSet = useMemo(
    () =>
      new Set(
        words
          .filter((w) => w.source !== 'ielts' || w.status !== 'new')
          .map((w) => w.word.toLowerCase())
      ),
    [words]
  );

  const advancedHighlightTokens = useMemo(() => {
    const set = new Set<string>();
    activeArticle?.advancedVocab?.forEach((v) => {
      v.word
        .toLowerCase()
        .split(/\s+/)
        .forEach((part) => {
          if (part.length > 2) set.add(part);
        });
    });
    return set;
  }, [activeArticle]);

  const handleTapWord = (rawToken: string, paragraph: string) => {
    const cleaned = rawToken.replace(/^[^a-zA-Z]+|[^a-zA-Z-]+$/g, '');
    if (!cleaned || cleaned.length < 2) return;

    const advMatch = activeArticle?.advancedVocab?.find((v) =>
      v.word.toLowerCase().split(/\s+/).includes(cleaned.toLowerCase())
    );
    const localEntry = lookupWord(cleaned, words);
    const entry: DictionaryEntry | null =
      localEntry ??
      (advMatch
        ? {
            word: advMatch.word,
            phonetic: advMatch.phonetic,
            partOfSpeech: 'Band 8+',
            meaning: advMatch.meaning,
            mnemonic: `${advMatch.replaces} · ${advMatch.note}`
          }
        : null);

    const sentence = extractSentence(paragraph, cleaned);

    setSelectedInfo({
      cleanWord: entry?.word ?? cleaned,
      sentence,
      entry
    });
    setCustomMeaning(entry?.meaning ?? '');
    speakText(cleaned, accent, rate);
  };

  const handleOnlineLookupInDrawer = async () => {
    if (!selectedInfo) return;
    setOnlineLoading(true);
    try {
      const res = await lookupWordSmart(selectedInfo.cleanWord, words);
      const entry: DictionaryEntry = {
        word: res.word,
        phonetic: res.phonetic,
        partOfSpeech: res.partOfSpeech,
        meaning: res.meaningCn,
        mnemonic: res.mnemonic
      };
      setSelectedInfo((prev) => (prev ? { ...prev, entry } : null));
      setCustomMeaning(res.meaningCn);
    } catch {
      // User can still enter custom meaning manually
    } finally {
      setOnlineLoading(false);
    }
  };

  const toggleParagraphTranslation = async (pIdx: number, paraText: string) => {
    if (!activeArticle) return;
    const key = `${activeArticle.id}-${pIdx}`;
    const isCurrentlyOpen = Boolean(openTransMap[key]);

    if (isCurrentlyOpen) {
      setOpenTransMap((prev) => ({ ...prev, [key]: false }));
      return;
    }

    setOpenTransMap((prev) => ({ ...prev, [key]: true }));

    const builtinTrans = activeArticle.paragraphTranslations?.[pIdx];
    if (builtinTrans || dynamicTransMap[key]) return;

    setTranslatingKey(key);
    try {
      const result = await translateWithMyMemory(paraText, 'en|zh-CN');
      setDynamicTransMap((prev) => ({ ...prev, [key]: result.translatedText }));
    } catch {
      setDynamicTransMap((prev) => ({
        ...prev,
        [key]: '暂时无法获取在线译文，请检查网络连接后重试。'
      }));
    } finally {
      setTranslatingKey(null);
    }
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
      sourceName: '自定义导入',
      category: '自定义',
      level: '自定义',
      readMinutes: Math.max(1, Math.round(wordCount / 140)),
      summary: '用户导入的自定义英文阅读短文，支持逐词点查与段落一键翻译。',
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
    ? activeVocabSet.has(selectedInfo.cleanWord.toLowerCase())
    : false;

  const isSelectedInAllWords = selectedInfo
    ? vocabSet.has(selectedInfo.cleanWord.toLowerCase())
    : false;

  const handleAddToVocab = () => {
    if (!selectedInfo) return;
    const meaning =
      customMeaning.trim() ||
      selectedInfo.entry?.meaning ||
      '自定义生词（待补充释义）';
    onAddWord({
      word: selectedInfo.cleanWord.toLowerCase(),
      phonetic: selectedInfo.entry?.phonetic ?? '/.../',
      partOfSpeech: selectedInfo.entry?.partOfSpeech ?? 'vocab',
      meaning,
      example: selectedInfo.sentence,
      mnemonic: selectedInfo.entry?.mnemonic ?? '来自外刊精读划词收藏。'
    });
  };

  const coreVocabDisplay =
    activeArticle?.coreVocabCount ??
    activeArticle?.advancedVocab?.length ??
    0;

  return (
    <div className="space-y-3.5 pb-8">
      {/* Group Filter Pills */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(
            [
              { key: 'all', label: '全部文章' },
              { key: 'journal', label: '名刊精读 (10)' },
              { key: 'graded', label: '分级短文' }
            ] as { key: ArticleGroupFilter; label: string }[]
          ).map((g) => (
            <button
              key={g.key}
              type="button"
              onClick={() => setGroupFilter(g.key)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                groupFilter === g.key
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowComposer(true)}
          className="flex shrink-0 items-center gap-1 rounded-full border border-dashed border-indigo-300 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-700 transition active:scale-95"
        >
          <FilePlus2 className="h-3.5 w-3.5" />
          粘贴文章
        </button>
      </div>

      {/* Horizontal Article Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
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
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] opacity-75">
                  {art.sourceName ?? art.category}
                </span>
              </div>
              <div className="mt-0.5 max-w-[165px] truncate">{art.title}</div>
            </button>
          );
        })}
      </div>

      {/* Article Reader Card */}
      {activeArticle && (
        <article className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
          {/* Source, Level, Time, Core Vocab Metadata */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {activeArticle.sourceName && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getSourceBadgeStyle(
                    activeArticle.sourceName
                  )}`}
                >
                  <Newspaper className="h-3 w-3" />
                  {activeArticle.sourceName}
                </span>
              )}
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                {activeArticle.category}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                {activeArticle.level}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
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

          <div className="mt-2.5 flex items-center gap-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              预计 {activeArticle.readMinutes} 分钟
            </span>
            {coreVocabDisplay > 0 && (
              <span className="flex items-center gap-1 text-amber-700">
                <BookMarked className="h-3 w-3" />
                核心高阶词 {coreVocabDisplay} 个
              </span>
            )}
          </div>

          <h2 className="mt-2.5 text-xl font-bold leading-snug text-slate-900">
            {activeArticle.title}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            {activeArticle.summary}
          </p>

          <div className="my-4 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
            点击任意单词可查词并加入生词本；琥珀色高亮为雅思高阶替换词；每段右侧点击「译」可展开参考中文译文。
          </div>

          {/* Paragraphs with per-paragraph "译" button */}
          <div className="space-y-4">
            {activeArticle.paragraphs.map((para, pIdx) => {
              const tKey = `${activeArticle.id}-${pIdx}`;
              const isTransOpen = Boolean(openTransMap[tKey]);
              const transText =
                activeArticle.paragraphTranslations?.[pIdx] ?? dynamicTransMap[tKey];
              const isTranslating = translatingKey === tKey;

              return (
                <div key={pIdx} className="space-y-2">
                  <div className="flex items-start gap-2">
                    <p className="flex-1 select-none text-[16px] leading-[1.85] text-slate-800">
                      {para.split(/(\s+)/).map((token, tIdx) => {
                        if (/^\s+$/.test(token)) return token;
                        const clean = token
                          .replace(/^[^a-zA-Z]+|[^a-zA-Z-]+$/g, '')
                          .toLowerCase();
                        const isBandHighlight =
                          clean.length > 2 && advancedHighlightTokens.has(clean);
                        const inPriorityVocab =
                          clean.length > 1 && activeVocabSet.has(clean);
                        const isKnown =
                          clean.length > 1 &&
                          (vocabSet.has(clean) || Boolean(READER_DICTIONARY[clean]));
                        const isSelected =
                          selectedInfo &&
                          clean &&
                          (selectedInfo.cleanWord.toLowerCase() === clean ||
                            token
                              .toLowerCase()
                              .includes(selectedInfo.cleanWord.toLowerCase()));

                        return (
                          <span
                            key={`${pIdx}-${tIdx}`}
                            onClick={() => handleTapWord(token, para)}
                            className={`inline-block cursor-pointer rounded-md px-0.5 transition active:scale-95 ${
                              isSelected
                                ? 'bg-indigo-600 text-white'
                                : isBandHighlight
                                  ? 'border-b-2 border-amber-400 bg-amber-100/75 font-medium text-amber-950'
                                  : inPriorityVocab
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

                    <button
                      type="button"
                      onClick={() => void toggleParagraphTranslation(pIdx, para)}
                      className={`mt-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition active:scale-95 ${
                        isTransOpen
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'border border-slate-200 bg-slate-50 text-slate-500 hover:border-indigo-300 hover:text-indigo-600'
                      }`}
                      aria-label={`展开第 ${pIdx + 1} 段中文译文`}
                      title="展开/收起本段中文译文"
                    >
                      译
                    </button>
                  </div>

                  {isTransOpen && (
                    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
                      {isTranslating ? (
                        <span className="flex items-center gap-1.5 text-indigo-600">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          正在调用翻译接口生成中文译文...
                        </span>
                      ) : (
                        transText
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Core IELTS Band 8+ Vocab & Complex Sentence Analysis */}
          {((activeArticle.advancedVocab && activeArticle.advancedVocab.length > 0) ||
            (activeArticle.sentenceAnalyses &&
              activeArticle.sentenceAnalyses.length > 0)) && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowStudyNotes((prev) => !prev)}
                className="flex w-full items-center justify-between text-left"
              >
                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  雅思高阶替换词与长难句精析
                </div>
                {showStudyNotes ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {showStudyNotes && (
                <div className="mt-3 space-y-4">
                  {activeArticle.advancedVocab &&
                    activeArticle.advancedVocab.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-[11px] font-semibold text-amber-700">
                          核心高阶替换词（点击加入生词本）
                        </div>
                        {activeArticle.advancedVocab.map((item) => {
                          const saved = activeVocabSet.has(item.word.toLowerCase());
                          return (
                            <div
                              key={item.word}
                              className="rounded-2xl border border-amber-200/70 bg-amber-50/50 p-3"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-bold text-slate-900">
                                      {item.word}
                                    </span>
                                    <span className="font-mono text-[11px] text-slate-500">
                                      {item.phonetic}
                                    </span>
                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                                      {item.replaces}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-xs font-semibold text-slate-800">
                                    {item.meaning}
                                  </p>
                                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                                    {item.note}
                                  </p>
                                </div>

                                <div className="flex shrink-0 items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => speakText(item.word, accent, rate)}
                                    className="rounded-xl bg-white p-1.5 text-indigo-600 shadow-sm active:scale-95"
                                    aria-label={`朗读 ${item.word}`}
                                  >
                                    <Volume2 className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={saved}
                                    onClick={() =>
                                      onAddWord({
                                        word: item.word.toLowerCase(),
                                        phonetic: item.phonetic,
                                        partOfSpeech: 'Band 8+',
                                        meaning: item.meaning,
                                        example:
                                          extractSentence(
                                            activeArticle.paragraphs.join(' '),
                                            item.word
                                          ) || activeArticle.paragraphs[0],
                                        mnemonic: `${item.replaces} · ${item.note}`
                                      })
                                    }
                                    className={`rounded-xl p-1.5 shadow-sm transition active:scale-95 ${
                                      saved
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : 'bg-indigo-600 text-white'
                                    }`}
                                    aria-label={`收藏 ${item.word}`}
                                  >
                                    {saved ? (
                                      <BookmarkCheck className="h-3.5 w-3.5" />
                                    ) : (
                                      <BookmarkPlus className="h-3.5 w-3.5" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                  {activeArticle.sentenceAnalyses &&
                    activeArticle.sentenceAnalyses.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-[11px] font-semibold text-indigo-700">
                          长难句结构精析
                        </div>
                        {activeArticle.sentenceAnalyses.map((sa, idx) => (
                          <div
                            key={idx}
                            className="space-y-1.5 rounded-2xl border border-indigo-100 bg-slate-50 p-3.5 text-xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold leading-relaxed text-slate-900">
                                “{sa.sentence}”
                              </p>
                              <button
                                type="button"
                                onClick={() => speakText(sa.sentence, accent, rate)}
                                className="shrink-0 rounded-xl bg-white p-1.5 text-indigo-600 shadow-sm active:scale-95"
                                aria-label="朗读长难句"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="text-slate-600">{sa.translation}</p>
                            <div className="rounded-xl bg-white px-2.5 py-1.5 text-[11px] text-indigo-700">
                              <strong>句法拆解：</strong>
                              {sa.structure}
                            </div>
                            <p className="text-[11px] leading-relaxed text-slate-600">
                              <strong className="text-slate-800">高分点拨：</strong>
                              {sa.explanation}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                </div>
              )}
            </div>
          )}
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
              <div className="mt-2 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[11px] font-medium text-slate-400">
                    本地词库未命中，可联网查询或输入自定义释义：
                  </label>
                  <button
                    type="button"
                    disabled={onlineLoading}
                    onClick={() => void handleOnlineLookupInDrawer()}
                    className="flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700"
                  >
                    {onlineLoading ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Globe2 className="h-3 w-3" />
                    )}
                    联网查词
                  </button>
                </div>
                <input
                  type="text"
                  value={customMeaning}
                  onChange={(e) => setCustomMeaning(e.target.value)}
                  placeholder="输入中文释义（如：敏捷的；高效的）"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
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
                  {isSelectedInAllWords
                    ? '加入生词本（优先背诵并附带例句）'
                    : '一键加入生词本（附带当前例句）'}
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
                  placeholder="在这里粘贴英文新闻、外刊段落或邮件..."
                  className="mt-1 w-full rounded-2xl border border-slate-200 px-3.5 py-2.5 text-sm leading-relaxed focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-4 w-full rounded-2xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-card transition active:scale-[0.98]"
            >
              保存并开始精读
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
