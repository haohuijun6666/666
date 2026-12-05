import { createInitialWords } from '../data/initialWords';
import { AppDataState, BackupPayload, WordItem } from '../types';
import { createEmptyDailyProgress, getTodayKey } from './sm2';

const STORAGE_KEY = 'lexiflow_app_data_v1';

export function getDefaultAppState(): AppDataState {
  return {
    words: createInitialWords(),
    customArticles: [],
    settings: {
      accent: 'en-US',
      rate: 1.0,
      dailyGoal: 15
    },
    checkInDates: [],
    dailyProgress: createEmptyDailyProgress()
  };
}

export function loadAppState(): AppDataState {
  const fallback = getDefaultAppState();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<AppDataState>;
    const today = getTodayKey();
    const dailyProgress =
      parsed.dailyProgress && parsed.dailyProgress.date === today
        ? parsed.dailyProgress
        : createEmptyDailyProgress(today);

    return {
      words: Array.isArray(parsed.words) && parsed.words.length > 0 ? parsed.words : fallback.words,
      customArticles: Array.isArray(parsed.customArticles) ? parsed.customArticles : [],
      settings: {
        accent: parsed.settings?.accent === 'en-GB' ? 'en-GB' : 'en-US',
        rate:
          parsed.settings?.rate === 0.75 ||
          parsed.settings?.rate === 1.0 ||
          parsed.settings?.rate === 1.25
            ? parsed.settings.rate
            : 1.0,
        dailyGoal:
          typeof parsed.settings?.dailyGoal === 'number' && parsed.settings.dailyGoal >= 5
            ? parsed.settings.dailyGoal
            : 15
      },
      checkInDates: Array.isArray(parsed.checkInDates) ? parsed.checkInDates : [],
      dailyProgress
    };
  } catch {
    return fallback;
  }
}

export function saveAppState(state: AppDataState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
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

  const today = getTodayKey();
  const dailyProgress =
    data.dailyProgress && data.dailyProgress.date === today
      ? data.dailyProgress
      : createEmptyDailyProgress(today);

  return {
    words: data.words,
    customArticles: Array.isArray(data.customArticles) ? data.customArticles : [],
    settings: {
      accent: data.settings?.accent === 'en-GB' ? 'en-GB' : 'en-US',
      rate:
        data.settings?.rate === 0.75 ||
        data.settings?.rate === 1.0 ||
        data.settings?.rate === 1.25
          ? data.settings.rate
          : 1.0,
      dailyGoal:
        typeof data.settings?.dailyGoal === 'number' && data.settings.dailyGoal >= 5
          ? data.settings.dailyGoal
          : 15
    },
    checkInDates: Array.isArray(data.checkInDates) ? data.checkInDates : [],
    dailyProgress
  };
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
      source: 'import'
    });
  });

  return { added, skipped };
}
