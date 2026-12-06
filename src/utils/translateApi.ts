import { READER_DICTIONARY } from '../data/articles';
import {
  DictionaryMeaningGroup,
  SentenceTranslationResult,
  WordItem,
  WordLookupResult
} from '../types';

export function isSingleEnglishWord(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  return /^[a-zA-Z][a-zA-Z-]{0,34}$/.test(trimmed);
}

export function detectLangPair(input: string): 'en|zh-CN' | 'zh-CN|en' {
  return /[\u4e00-\u9fff]/.test(input) ? 'zh-CN|en' : 'en|zh-CN';
}

function findLocalWord(
  rawWord: string,
  vocabWords: WordItem[]
): WordItem | null {
  const lower = rawWord.trim().toLowerCase();
  const exact = vocabWords.find((w) => w.word.toLowerCase() === lower);
  if (exact) return exact;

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

  for (const c of candidates) {
    if (!c || c === lower) continue;
    const hit = vocabWords.find((w) => w.word.toLowerCase() === c);
    if (hit) return hit;
  }

  return null;
}

async function fetchMyMemoryChunk(
  text: string,
  langPair: 'en|zh-CN' | 'zh-CN|en'
): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    text
  )}&langpair=${encodeURIComponent(langPair)}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`翻译接口响应异常 (${res.status})`);
  }

  const json = (await res.json()) as {
    responseStatus?: number;
    responseDetails?: string;
    responseData?: { translatedText?: string };
  };

  const translated = json.responseData?.translatedText?.trim();
  if (!translated || (json.responseStatus && json.responseStatus >= 400)) {
    throw new Error(json.responseDetails || '翻译服务暂时不可用');
  }

  return translated;
}

export async function translateWithMyMemory(
  rawText: string,
  preferredPair?: 'en|zh-CN' | 'zh-CN|en'
): Promise<SentenceTranslationResult> {
  const text = rawText.trim();
  if (!text) {
    throw new Error('请输入需要翻译的内容');
  }

  const langPair = preferredPair ?? detectLangPair(text);

  if (text.length <= 450) {
    const translatedText = await fetchMyMemoryChunk(text, langPair);
    return {
      sourceText: text,
      translatedText,
      langPair
    };
  }

  // Split long paragraphs by sentence boundaries so GET length stays under MyMemory limits
  const sentences = text.match(/[^.!?。！？\n]+[.!?。！？\n]*/g) ?? [text];
  const chunks: string[] = [];
  let buffer = '';

  for (const s of sentences) {
    if ((buffer + s).length > 420 && buffer) {
      chunks.push(buffer.trim());
      buffer = s;
    } else {
      buffer += s;
    }
  }
  if (buffer.trim()) {
    chunks.push(buffer.trim());
  }

  const translatedChunks: string[] = [];
  for (const chunk of chunks) {
    translatedChunks.push(await fetchMyMemoryChunk(chunk, langPair));
  }

  return {
    sourceText: text,
    translatedText: translatedChunks.join(' '),
    langPair
  };
}

interface FreeDictApiEntry {
  word?: string;
  phonetic?: string;
  phonetics?: { text?: string; audio?: string }[];
  meanings?: {
    partOfSpeech?: string;
    definitions?: {
      definition?: string;
      example?: string;
    }[];
  }[];
}

export async function lookupWordSmart(
  rawWord: string,
  vocabWords: WordItem[]
): Promise<WordLookupResult> {
  const clean = rawWord.trim().toLowerCase();
  if (!clean) {
    throw new Error('请输入有效英文单词');
  }

  // 1. Local 8,500+ IELTS + built-in vocab lookup
  const localHit = findLocalWord(clean, vocabWords);
  if (localHit) {
    return {
      word: localHit.word,
      phonetic: localHit.phonetic,
      partOfSpeech: localHit.partOfSpeech,
      meaningCn: localHit.meaning,
      meanings: [
        {
          partOfSpeech: localHit.partOfSpeech,
          definitions: [
            {
              definition: localHit.meaning,
              example: localHit.example
            }
          ]
        }
      ],
      example: localHit.example,
      exampleCn: localHit.exampleCn,
      mnemonic: localHit.mnemonic,
      source: 'local'
    };
  }

  // 2. Local reader dictionary fallback
  const readerHit = READER_DICTIONARY[clean];
  if (readerHit) {
    return {
      word: readerHit.word,
      phonetic: readerHit.phonetic,
      partOfSpeech: readerHit.partOfSpeech,
      meaningCn: readerHit.meaning,
      meanings: [
        {
          partOfSpeech: readerHit.partOfSpeech,
          definitions: [{ definition: readerHit.meaning }]
        }
      ],
      example: `I encountered "${readerHit.word}" while reading an English article.`,
      mnemonic: readerHit.mnemonic,
      source: 'local'
    };
  }

  // 3. Free Dictionary API + optional MyMemory Chinese gloss
  const [dictRes, cnTranslation] = await Promise.all([
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`),
    translateWithMyMemory(clean, 'en|zh-CN').catch(() => null)
  ]);

  if (!dictRes.ok) {
    throw new Error(`未在本地词库或在线词典中找到 "${clean}"`);
  }

  const entries = (await dictRes.json()) as FreeDictApiEntry[];
  const first = entries[0];
  if (!first) {
    throw new Error(`未找到 "${clean}" 的词典释义`);
  }

  const phonetic =
    first.phonetic ||
    first.phonetics?.find((p) => p.text && p.text.trim())?.text ||
    '/.../';

  const rawAudio = first.phonetics?.find((p) => p.audio && p.audio.trim())?.audio;
  const audioUrl = rawAudio
    ? rawAudio.startsWith('//')
      ? `https:${rawAudio}`
      : rawAudio
    : undefined;

  const meanings: DictionaryMeaningGroup[] = (first.meanings ?? [])
    .filter((m) => m.partOfSpeech && m.definitions && m.definitions.length > 0)
    .map((m) => ({
      partOfSpeech: m.partOfSpeech as string,
      definitions: (m.definitions ?? []).slice(0, 3).map((d) => ({
        definition: d.definition ?? '',
        example: d.example
      }))
    }));

  const primaryPos = meanings[0]?.partOfSpeech ?? 'vocab';
  const firstExample =
    meanings.flatMap((m) => m.definitions).find((d) => d.example)?.example ||
    `Practice using "${first.word || clean}" in an authentic IELTS sentence.`;

  const firstEnDef = meanings[0]?.definitions[0]?.definition ?? '';
  const meaningCn = cnTranslation?.translatedText || firstEnDef || '暂无中文释义';

  return {
    word: first.word || clean,
    phonetic,
    partOfSpeech: primaryPos,
    meaningCn,
    meanings,
    example: firstExample,
    audioUrl,
    mnemonic: firstEnDef ? `英英释义：${firstEnDef}` : undefined,
    source: 'api'
  };
}
