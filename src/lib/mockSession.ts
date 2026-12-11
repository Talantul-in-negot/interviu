import type { Question, Category } from '../data/types';
import type { Rating } from './scheduler';

export interface MockSessionConfig {
  count: 5 | 10 | 20;
  category: Category | 'all';
  timerSeconds: number;
}

export interface MockAnswer {
  questionId: string;
  userNotes: string;
  rating: Rating | null;
  timedOut: boolean;
  secondsTaken: number;
}

export interface MockSessionState {
  questionIds: string[];
  currentIndex: number;
  answers: MockAnswer[];
  finished: boolean;
}

/** Fisher-Yates shuffle; accepts an injectable RNG so tests are deterministic. */
export function shuffle<T>(arr: T[], rng: () => number = Math.random): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function buildSession(
  pool: Question[],
  config: MockSessionConfig,
  rng: () => number = Math.random,
): MockSessionState {
  const candidates =
    config.category === 'all' ? pool : pool.filter((q) => q.category === config.category);
  const picked = shuffle(candidates, rng).slice(0, config.count);
  return {
    questionIds: picked.map((q) => q.id),
    currentIndex: 0,
    answers: [],
    finished: picked.length === 0,
  };
}

export function recordAnswer(
  state: MockSessionState,
  answer: Omit<MockAnswer, 'questionId'>,
): MockSessionState {
  const questionId = state.questionIds[state.currentIndex];
  if (!questionId) return state;
  const answers = [...state.answers, { ...answer, questionId }];
  const nextIndex = state.currentIndex + 1;
  return {
    ...state,
    answers,
    currentIndex: nextIndex,
    finished: nextIndex >= state.questionIds.length,
  };
}

export interface MockSessionSummary {
  total: number;
  rated: number;
  timedOut: number;
  byRating: Record<Rating, number>;
  averageSeconds: number;
}

export function summarize(state: MockSessionState): MockSessionSummary {
  const byRating: Record<Rating, number> = { again: 0, hard: 0, good: 0, easy: 0 };
  let timedOut = 0;
  let totalSeconds = 0;

  for (const a of state.answers) {
    if (a.rating) byRating[a.rating] += 1;
    if (a.timedOut) timedOut += 1;
    totalSeconds += a.secondsTaken;
  }

  return {
    total: state.questionIds.length,
    rated: state.answers.filter((a) => a.rating !== null).length,
    timedOut,
    byRating,
    averageSeconds: state.answers.length > 0 ? totalSeconds / state.answers.length : 0,
  };
}
