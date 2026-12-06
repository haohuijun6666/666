export type TabKey = 'learn' | 'read' | 'translate' | 'quiz' | 'profile';

export type WordStatus = 'new' | 'learning' | 'mastered';

export type IeltsCategory = 'ielts_core' | 'ielts_academic' | 'ielts_advanced';

export type ReviewRating = 'again' | 'hard' | 'good';

export type SpeechAccent = 'en-US' | 'en-GB';

export type SpeechRate = 0.75 | 1.0 | 1.25;

export interface WordItem {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  exampleCn: string;
  mnemonic: string;
  status: WordStatus;
  repetitions: number;
  interval: number; // days (can be fractional for short re-review)
  easeFactor: number;
  nextReviewAt: number; // timestamp ms
  lastReviewedAt?: number;
  wrongCount: number;
  createdAt: number;
  source?: 'builtin' | 'ielts' | 'reader' | 'import';
  category?: IeltsCategory;
  letter?: string;
}

export interface IeltsVocabRecord {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  exampleCn?: string;
  mnemonic?: string;
  category: IeltsCategory;
  letter?: string;
}

export interface AdvancedVocabNote {
  word: string;
  phonetic: string;
  meaning: string;
  replaces: string;
  note: string;
}

export interface SentenceAnalysis {
  sentence: string;
  translation: string;
  structure: string;
  explanation: string;
}

export interface Article {
  id: string;
  title: string;
  sourceName?: string;
  category:
    | '宏观经济'
    | '科技趋势'
    | '商业战略'
    | '科学探索'
    | '科技'
    | '商业'
    | '日常新闻'
    | '职场成长'
    | '自定义';
  level: 'B1 进阶' | 'B2 中高级' | 'C1 高阶' | '雅思 7.5-9.0' | '自定义';
  readMinutes: number;
  coreVocabCount?: number;
  summary: string;
  paragraphs: string[];
  paragraphTranslations?: string[];
  advancedVocab?: AdvancedVocabNote[];
  sentenceAnalyses?: SentenceAnalysis[];
  isCustom?: boolean;
}

export interface DictionaryEntry {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaning: string;
  mnemonic?: string;
}

export interface DictionaryMeaningGroup {
  partOfSpeech: string;
  definitions: {
    definition: string;
    example?: string;
  }[];
}

export interface WordLookupResult {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaningCn: string;
  meanings: DictionaryMeaningGroup[];
  example: string;
  exampleCn?: string;
  mnemonic?: string;
  audioUrl?: string;
  source: 'local' | 'api';
}

export interface SentenceTranslationResult {
  sourceText: string;
  translatedText: string;
  langPair: 'en|zh-CN' | 'zh-CN|en';
}

export interface TranslationHistoryItem {
  id: string;
  query: string;
  mode: 'word' | 'sentence';
  preview: string;
  timestamp: number;
  wordResult?: WordLookupResult;
  sentenceResult?: SentenceTranslationResult;
}

export interface UserSettings {
  accent: SpeechAccent;
  rate: SpeechRate;
  dailyGoal: number;
  dailyNewLimit: number;
}

export interface DailyProgress {
  date: string; // YYYY-MM-DD
  reviewedCount: number;
  reviewedWordIds: string[];
  newWordIds: string[];
  quizCorrect: number;
  quizTotal: number;
}

export interface AppDataState {
  words: WordItem[];
  customArticles: Article[];
  settings: UserSettings;
  checkInDates: string[]; // YYYY-MM-DD[]
  dailyProgress: DailyProgress;
  translationHistory?: TranslationHistoryItem[];
}

export interface BackupPayload {
  version: number;
  app: 'LexiFlow';
  exportedAt: string;
  data: AppDataState;
}

export type QuizType = 'listen' | 'cloze';

export interface QuizQuestion {
  id: string;
  type: QuizType;
  targetWord: WordItem;
  promptText: string;
  promptSubtext?: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
  }[];
}
