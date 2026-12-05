import { DailyProgress, ReviewRating, WordItem, WordStatus } from '../types';

const ONE_MINUTE = 60 * 1000;
const ONE_DAY = 24 * 60 * ONE_MINUTE;

export function getTodayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function computeStreak(checkInDates: string[]): number {
  if (checkInDates.length === 0) return 0;
  const uniqueSet = new Set(checkInDates);
  const today = new Date();
  const todayKey = getTodayKey(today);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = getTodayKey(yesterday);

  // Streak is active if user checked in today or yesterday
  let cursor = new Date(today);
  if (!uniqueSet.has(todayKey)) {
    if (!uniqueSet.has(yesterdayKey)) {
      return 0;
    }
    cursor = yesterday;
  }

  let streak = 0;
  while (uniqueSet.has(getTodayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function createEmptyDailyProgress(dateKey: string = getTodayKey()): DailyProgress {
  return {
    date: dateKey,
    reviewedCount: 0,
    reviewedWordIds: [],
    quizCorrect: 0,
    quizTotal: 0
  };
}

/**
 * Simplified SM-2 algorithm tailored for quick mobile 3-button reviews:
 * - again: reset repetitions, immediate re-queue in ~2 minutes, status -> learning/new
 * - hard: keep/gentle step (10 mins if rep 0, or max(1, interval * 1.2)), slight ease drop
 * - good: rep 1 -> 1d, rep 2 -> 6d, rep >=3 -> round(interval * easeFactor)
 */
export function applySm2Review(
  word: WordItem,
  rating: ReviewRating,
  now: number = Date.now()
): WordItem {
  let { repetitions, interval, easeFactor, wrongCount, status } = word;

  if (rating === 'again') {
    repetitions = 0;
    interval = 0;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
    wrongCount += 1;
    status = 'learning';
    return {
      ...word,
      repetitions,
      interval,
      easeFactor,
      wrongCount,
      status,
      lastReviewedAt: now,
      nextReviewAt: now + 2 * ONE_MINUTE
    };
  }

  if (rating === 'hard') {
    easeFactor = Math.max(1.3, Number((easeFactor - 0.12).toFixed(2)));
    if (repetitions === 0) {
      interval = 0.25; // ~6 hours later
      repetitions = 1;
    } else {
      interval = Math.max(1, Math.round(interval * 1.2));
    }
    status = 'learning';
    return {
      ...word,
      repetitions,
      interval,
      easeFactor,
      status,
      lastReviewedAt: now,
      nextReviewAt: now + interval * ONE_DAY
    };
  }

  // rating === 'good'
  if (repetitions === 0) {
    interval = 1;
  } else if (repetitions === 1) {
    interval = 6;
  } else {
    interval = Math.max(2, Math.round(interval * easeFactor));
  }
  repetitions += 1;
  easeFactor = Math.min(3.0, Number((easeFactor + 0.08).toFixed(2)));

  const nextStatus: WordStatus =
    repetitions >= 3 && interval >= 6 ? 'mastered' : 'learning';

  return {
    ...word,
    repetitions,
    interval,
    easeFactor,
    status: nextStatus,
    lastReviewedAt: now,
    nextReviewAt: now + interval * ONE_DAY
  };
}

/**
 * Updates proficiency after a Quiz answer.
 * Wrong answers flag the word red, decrease easeFactor, reset repetitions,
 * increment wrongCount, and schedule immediately for priority review.
 */
export function applyQuizOutcome(
  word: WordItem,
  isCorrect: boolean,
  now: number = Date.now()
): WordItem {
  if (isCorrect) {
    const nextRep = word.repetitions + 1;
    const nextStatus: WordStatus =
      nextRep >= 3 && word.interval >= 6 ? 'mastered' : word.status === 'new' ? 'learning' : word.status;
    return {
      ...word,
      repetitions: nextRep,
      status: nextStatus,
      lastReviewedAt: now
    };
  }

  return {
    ...word,
    repetitions: 0,
    interval: 0,
    easeFactor: Math.max(1.3, Number((word.easeFactor - 0.25).toFixed(2))),
    wrongCount: word.wrongCount + 1,
    status: 'learning',
    lastReviewedAt: now,
    nextReviewAt: now
  };
}

/**
 * Returns today's prioritized learning queue:
 * 1. Priority mistakes / due learning words
 * 2. New words
 * 3. Any due mastered words
 */
export function getLearnQueue(words: WordItem[], now: number = Date.now()): WordItem[] {
  const due = words.filter((w) => w.nextReviewAt <= now);
  return due.sort((a, b) => {
    // Mistakes first
    if (a.wrongCount !== b.wrongCount) {
      return b.wrongCount - a.wrongCount;
    }
    // New & learning before mastered
    const rank = (s: WordStatus) => (s === 'learning' ? 0 : s === 'new' ? 1 : 2);
    if (rank(a.status) !== rank(b.status)) {
      return rank(a.status) - rank(b.status);
    }
    return a.nextReviewAt - b.nextReviewAt;
  });
}

export function formatIntervalLabel(days: number): string {
  if (days <= 0) return '2 分钟后';
  if (days < 1) return `${Math.round(days * 24)} 小时后`;
  if (days === 1) return '1 天后';
  return `${days} 天后`;
}
