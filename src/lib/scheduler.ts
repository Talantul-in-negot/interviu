/**
 * Simplified SM-2 spaced-repetition scheduler.
 *
 * Deviations from classic SM-2 (documented, not hidden):
 * - Ratings are the 4 Anki-style buckets (Again/Hard/Good/Easy) mapped to SM-2's
 *   0-5 quality scale as 0, 3, 4, 5 respectively.
 * - "Again" (quality < 3) resets repetitions and interval to the first step (1 day)
 *   instead of SM-2's "restart from scratch with ease unchanged" — we also apply a
 *   small ease penalty so repeatedly-failed cards surface sooner.
 */

export type Rating = 'again' | 'hard' | 'good' | 'easy';

export interface SchedulingState {
  ease: number; // SM-2 "E-Factor", starts at 2.5
  interval: number; // days until next review
  repetitions: number; // consecutive successful reviews
  lapses: number; // number of times rated "again" after being learned
  dueDate: string; // ISO date string
  lastReviewedAt: string | null;
}

export const INITIAL_SCHEDULING_STATE: SchedulingState = {
  ease: 2.5,
  interval: 0,
  repetitions: 0,
  lapses: 0,
  dueDate: new Date(0).toISOString(),
  lastReviewedAt: null,
};

const QUALITY: Record<Rating, number> = { again: 0, hard: 3, good: 4, easy: 5 };
const MIN_EASE = 1.3;

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function review(
  state: SchedulingState,
  rating: Rating,
  now: Date = new Date(),
): SchedulingState {
  const q = QUALITY[rating];
  let { ease, interval, repetitions, lapses } = state;

  if (q < 3) {
    repetitions = 0;
    lapses += 1;
    ease = Math.max(MIN_EASE, ease - 0.2);
    interval = 1;
  } else {
    ease = Math.max(MIN_EASE, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    repetitions += 1;
    if (repetitions === 1) interval = 1;
    else if (repetitions === 2) interval = 6;
    else interval = Math.round(interval * ease);

    if (rating === 'hard') interval = Math.max(1, Math.round(interval * 0.7));
    if (rating === 'easy') interval = Math.round(interval * 1.3);
  }

  return {
    ease,
    interval,
    repetitions,
    lapses,
    dueDate: addDays(now, interval).toISOString(),
    lastReviewedAt: now.toISOString(),
  };
}

export type CardStatus = 'new' | 'due' | 'learning' | 'mastered';

export function statusOf(state: SchedulingState, now: Date = new Date()): CardStatus {
  if (state.repetitions === 0 && state.lastReviewedAt === null) return 'new';
  if (new Date(state.dueDate) <= now) return 'due';
  if (state.repetitions >= 4 && state.interval >= 21) return 'mastered';
  return 'learning';
}

export function isDue(state: SchedulingState, now: Date = new Date()): boolean {
  return statusOf(state, now) === 'new' || statusOf(state, now) === 'due';
}
