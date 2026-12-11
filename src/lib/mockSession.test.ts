import { describe, it, expect } from 'vitest';
import { buildSession, recordAnswer, summarize, shuffle } from './mockSession';
import type { Question } from '../data/types';

function makeQuestions(n: number, category: Question['category'] = 'oop'): Question[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `q${i}`,
    text: `Question ${i}`,
    category,
    difficulty: 'easy' as const,
    tags: [],
    answerMd: 'answer',
  }));
}

const fixedRng = () => 0.42; // deterministic, no reordering needed for assertions below

describe('shuffle', () => {
  it('preserves all elements and does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input, fixedRng);
    expect(result.sort()).toEqual([1, 2, 3, 4, 5]);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('buildSession', () => {
  it('picks exactly `count` questions when enough are available', () => {
    const pool = makeQuestions(15);
    const session = buildSession(pool, { count: 10, category: 'all', timerSeconds: 120 }, fixedRng);
    expect(session.questionIds).toHaveLength(10);
    expect(new Set(session.questionIds).size).toBe(10);
  });

  it('caps at the available pool size when fewer questions exist', () => {
    const pool = makeQuestions(3);
    const session = buildSession(pool, { count: 10, category: 'all', timerSeconds: 120 }, fixedRng);
    expect(session.questionIds).toHaveLength(3);
  });

  it('filters by category before sampling', () => {
    const pool = [...makeQuestions(5, 'oop'), ...makeQuestions(5, 'sql')];
    const session = buildSession(pool, { count: 20, category: 'sql', timerSeconds: 120 }, fixedRng);
    expect(session.questionIds).toHaveLength(5);
  });

  it('is immediately finished when the pool is empty', () => {
    const session = buildSession([], { count: 5, category: 'all', timerSeconds: 120 }, fixedRng);
    expect(session.finished).toBe(true);
  });
});

describe('recordAnswer / summarize', () => {
  it('advances through the session and finishes after the last question', () => {
    const pool = makeQuestions(2);
    let session = buildSession(pool, { count: 5, category: 'all', timerSeconds: 60 }, fixedRng);
    expect(session.finished).toBe(false);

    session = recordAnswer(session, {
      userNotes: 'my answer',
      rating: 'good',
      timedOut: false,
      secondsTaken: 30,
    });
    expect(session.currentIndex).toBe(1);
    expect(session.finished).toBe(false);

    session = recordAnswer(session, {
      userNotes: '',
      rating: null,
      timedOut: true,
      secondsTaken: 60,
    });
    expect(session.finished).toBe(true);

    const summary = summarize(session);
    expect(summary.total).toBe(2);
    expect(summary.rated).toBe(1);
    expect(summary.timedOut).toBe(1);
    expect(summary.byRating.good).toBe(1);
    expect(summary.averageSeconds).toBe(45);
  });

  it('is a no-op once the session is already finished', () => {
    const pool = makeQuestions(1);
    let session = buildSession(pool, { count: 5, category: 'all', timerSeconds: 60 }, fixedRng);
    session = recordAnswer(session, {
      userNotes: '',
      rating: 'easy',
      timedOut: false,
      secondsTaken: 10,
    });
    expect(session.finished).toBe(true);
    const again = recordAnswer(session, {
      userNotes: '',
      rating: 'easy',
      timedOut: false,
      secondsTaken: 10,
    });
    expect(again.answers).toHaveLength(1);
  });
});
