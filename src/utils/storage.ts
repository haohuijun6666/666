import { createInitialWords } from '../data/initialWords';
import {
  AppDataState,
  BackupPayload,
  DailyProgress,
  IeltsVocabRecord,
  UserSettings,
  WordItem
} from '../types';
import { createEmptyDailyProgress, getTodayKey } from './sm2';

const LEGACY_LOCAL_STORAGE_KEY = 'lexiflow_app_data_v1';
const TRANSLATE_HISTORY_KEY = 'lexiflow_translate_history_v1';
const IDB_NAME = 'lexiflow_idb_v1';
const IDB_VERSION = 1;
const IDB_STORE = 'app_data';
const IDB_STATE_KEY = 'state';

export function loadTranslateHistoryFromLocal(): AppDataState['translationHistory'] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TRANSLATE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
}

export function saveTranslateHistoryToLocal(
  history: NonNullable<AppDataState['translationHistory']>
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      TRANSLATE_HISTORY_KEY,
      JSON.stringify(history.slice(0, 10))
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getDefaultAppState(): AppDataState {
  return {
    words: createInitialWords(),
    customArticles: [],
    settings: {
      accent: 'en-US',
      rate: 1.0,
      dailyGoal: 20,
      dailyNewLimit: 20
    },
    checkInDates: [],
    dailyProgress: createEmptyDailyProgress(),
    translationHistory: loadTranslateHistoryFromLocal()
  };
}

function normalizeSettings(raw?: Partial<UserSettings>): UserSettings {
  return {
    accent: raw?.accent === 'en-GB' ? 'en-GB' : 'en-US',
    rate:
      raw?.rate === 0.75 || raw?.rate === 1.0 || raw?.rate === 1.25
        ? raw.rate
        : 1.0,
    dailyGoal:
      typeof raw?.dailyGoal === 'number' && raw.dailyGoal >= 5
        ? raw.dailyGoal
        : 20,
    dailyNewLimit:
      typeof raw?.dailyNewLimit === 'number' && raw.dailyNewLimit >= 5
        ? raw.dailyNewLimit
        : 20
  };
}

function normalizeDailyProgress(raw?: Partial<DailyProgress>): DailyProgress {
  const today = getTodayKey();
  if (!raw || raw.date !== today) {
    return createEmptyDailyProgress(today);
  }
  return {
    date: today,
    reviewedCount: typeof raw.reviewedCount === 'number' ? raw.reviewedCount : 0,
    reviewedWordIds: Array.isArray(raw.reviewedWordIds) ? raw.reviewedWordIds : [],
    newWordIds: Array.isArray(raw.newWordIds) ? raw.newWordIds : [],
    quizCorrect: typeof raw.quizCorrect === 'number' ? raw.quizCorrect : 0,
    quizTotal: typeof raw.quizTotal === 'number' ? raw.quizTotal : 0
  };
}

export function normalizeAppState(parsed?: Partial<AppDataState> | null): AppDataState {
  const fallback = getDefaultAppState();
  if (!parsed) return fallback;

  return {
    words:
      Array.isArray(parsed.words) && parsed.words.length > 0
        ? parsed.words
        : fallback.words,
    customArticles: Array.isArray(parsed.customArticles)
      ? parsed.customArticles
      : [],
    settings: normalizeSettings(parsed.settings),
    checkInDates: Array.isArray(parsed.checkInDates) ? parsed.checkInDates : [],
    dailyProgress: normalizeDailyProgress(parsed.dailyProgress),
    translationHistory: Array.isArray(parsed.translationHistory)
      ? parsed.translationHistory.slice(0, 10)
      : loadTranslateHistoryFromLocal()
  };
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGetState(): Promise<Partial<AppDataState> | null> {
  const db = await openDatabase();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_STATE_KEY);
      req.onsuccess = () => resolve((req.result as Partial<AppDataState>) ?? null);
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
    } catch {
      db.close();
      resolve(null);
    }
  });
}

async function idbSetState(state: AppDataState): Promise<boolean> {
  const db = await openDatabase();
  if (!db) return false;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(state, IDB_STATE_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

function readLegacyLocalStorage(): Partial<AppDataState> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LEGACY_LOCAL_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<AppDataState>;
  } catch {
    return null;
  }
}

export async function loadAppStateFromIdb(): Promise<AppDataState> {
  const cached = await idbGetState();
  if (cached && Array.isArray(cached.words) && cached.words.length > 0) {
    return normalizeAppState(cached);
  }

  // Migrate legacy localStorage data into IndexedDB if present
  const legacy = readLegacyLocalStorage();
  if (legacy && Array.isArray(legacy.words) && legacy.words.length > 0) {
    const migrated = normalizeAppState(legacy);
    const saved = await idbSetState(migrated);
    if (saved) {
      try {
        window.localStorage.removeItem(LEGACY_LOCAL_STORAGE_KEY);
      } catch {
        // Ignore cleanup failure
      }
    }
    return migrated;
  }

  const initial = getDefaultAppState();
  await idbSetState(initial);
  return initial;
}

export async function saveAppStateToIdb(state: AppDataState): Promise<void> {
  const saved = await idbSetState(state);
  // Fallback only if IndexedDB is completely unavailable and payload fits quota
  if (!saved && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LEGACY_LOCAL_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }
}

export async function fetchIeltsVocabRecords(): Promise<IeltsVocabRecord[]> {
  const res = await fetch('/data/ielts-vocab.json', { cache: 'force-cache' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const records = (await res.json()) as IeltsVocabRecord[];
  return Array.isArray(records) ? records : [];
}

export function mergeIeltsRecordsIntoWords(
  currentWords: WordItem[],
  records: IeltsVocabRecord[]
): { mergedWords: WordItem[]; addedCount: number } {
  if (records.length === 0) {
    return { mergedWords: currentWords, addedCount: 0 };
  }

  const recordByWord = new Map<string, IeltsVocabRecord>();
  for (const r of records) {
    if (r && typeof r.word === 'string') {
      recordByWord.set(r.word.toLowerCase(), r);
    }
  }

  const existingSet = new Set<string>();
  const updatedExisting = currentWords.map((w) => {
    const lower = w.word.toLowerCase();
    existingSet.add(lower);
    const matched = recordByWord.get(lower);
    if (matched && (!w.category || !w.letter)) {
      return {
        ...w,
        category: w.category ?? matched.category,
        letter: w.letter ?? matched.letter ?? w.word[0]?.toUpperCase()
      };
    }
    return w;
  });

  const now = Date.now();
  const additions: WordItem[] = [];
  records.forEach((rec, idx) => {
    const lower = rec.word.toLowerCase();
    if (existingSet.has(lower)) return;
    existingSet.add(lower);
    additions.push({
      id: rec.id || `ielts-${now}-${idx}`,
      word: rec.word,
      phonetic: rec.phonetic || '/.../',
      partOfSpeech: rec.partOfSpeech || 'vocab',
      meaning: rec.meaning,
      example: rec.example,
      exampleCn: rec.exampleCn ?? '',
      mnemonic: rec.mnemonic ?? '',
      status: 'new',
      repetitions: 0,
      interval: 0,
      easeFactor: 2.5,
      nextReviewAt: now + idx,
      wrongCount: 0,
      createdAt: now,
      source: 'ielts',
      category: rec.category,
      letter: rec.letter ?? rec.word[0]?.toUpperCase()
    });
  });

  if (additions.length === 0) {
    return { mergedWords: updatedExisting, addedCount: 0 };
  }

  return {
    mergedWords: [...updatedExisting, ...additions],
    addedCount: additions.length
  };
}

export async function fetchAndMergeIeltsVocab(
  currentWords: WordItem[]
): Promise<{ mergedWords: WordItem[]; addedCount: number }> {
  const records = await fetchIeltsVocabRecords();
  return mergeIeltsRecordsIntoWords(currentWords, records);
}

export function exportBackupJson(state: AppDataState): void {
  const payload: BackupPayload = {
    version: 1,
    app: 'LexiFlow',
    exportedAt: new Date().toISOString(),
    data: state
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lexiflow-backup-${getTodayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseBackupJson(rawText: string): AppDataState {
  const parsed = JSON.parse(rawText) as Partial<BackupPayload> & Partial<AppDataState>;
  const data = parsed.data ?? (parsed as Partial<AppDataState>);

  if (!data || !Array.isArray(data.words)) {
    throw new Error('无效的 LexiFlow 备份文件格式');
  }

  return normalizeAppState(data);
}

/**
 * Parses batch text in format:
 * 单词 | 音标 | 释义 | 例句
 * Optional 5th / 6th columns: | 例句中文 | 助记提示
 */
export function parseBatchWords(
  rawText: string,
  existingWords: WordItem[]
): { added: WordItem[]; skipped: number } {
  const existingSet = new Set(existingWords.map((w) => w.word.toLowerCase()));
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const now = Date.now();
  const added: WordItem[] = [];
  let skipped = 0;

  lines.forEach((line, index) => {
    const parts = line.split('|').map((p) => p.trim());
    if (parts.length < 3 || !parts[0] || !parts[2]) {
      skipped += 1;
      return;
    }

    const cleanWord = parts[0].toLowerCase();
    if (existingSet.has(cleanWord)) {
      skipped += 1;
      return;
    }
    existingSet.add(cleanWord);

    added.push({
      id: `import-${now}-${index}`,
      word: parts[0],
      phonetic: parts[1] || '/.../',
      partOfSpeech: 'vocab',
      meaning: parts[2],
      example: parts[3] || `I am practicing how to use "${parts[0]}" naturally.`,
      exampleCn: parts[4] || '',
      mnemonic: parts[5] || '结合自定义例句与朗读语境记忆。',
      status: 'new',
      repetitions: 0,
      interval: 0,
      easeFactor: 2.5,
      nextReviewAt: now,
      wrongCount: 0,
      createdAt: now,
      source: 'import',
      letter: parts[0][0]?.toUpperCase()
    });
  });

  return { added, skipped };
}
