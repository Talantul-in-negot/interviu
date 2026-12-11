import { describe, it, expect } from 'vitest';
import {
  INITIAL_SCHEDULING_STATE,
  review,
  statusOf,
  isDue,
  type SchedulingState,
} from './scheduler';

describe('scheduler (SM-2 variant)', () => {
  it('starts as a new card that is due', () => {
    expect(statusOf(INITIAL_SCHEDULING_STATE)).toBe('new');
    expect(isDue(INITIAL_SCHEDULING_STATE)).toBe(true);
  });

  it('schedules the first "good" review 1 day out', () => {
    const now = new Date('2024-01-01T00:00:00.000Z');
    const next = review(INITIAL_SCHEDULING_STATE, 'good', now);
    expect(next.repetitions).toBe(1);
    expect(next.interval).toBe(1);
    expect(new Date(next.dueDate).toISOString()).toBe('2024-01-02T00:00:00.000Z');
  });

  it('grows the interval across consecutive "good" reviews', () => {
    const now = new Date('2024-01-01T00:00:00.000Z');
    let state = INITIAL_SCHEDULING_STATE;
    state = review(state, 'good', now);
    expect(state.interval).toBe(1);
    state = review(state, 'good', now);
    expect(state.interval).toBe(6);
    const before = state.interval;
    state = review(state, 'good', now);
    expect(state.interval).toBeGreaterThan(before);
  });

  it('resets repetitions and shortens the interval on "again"', () => {
    const now = new Date('2024-01-01T00:00:00.000Z');
    let state = INITIAL_SCHEDULING_STATE;
    state = review(state, 'good', now);
    state = review(state, 'good', now);
    expect(state.repetitions).toBe(2);
    const lapsedBefore = state.lapses;
    state = review(state, 'again', now);
    expect(state.repetitions).toBe(0);
    expect(state.interval).toBe(1);
    expect(state.lapses).toBe(lapsedBefore + 1);
  });

  it('never lets ease drop below the SM-2 floor', () => {
    const now = new Date('2024-01-01T00:00:00.000Z');
    let state: SchedulingState = INITIAL_SCHEDULING_STATE;
    for (let i = 0; i < 20; i++) state = review(state, 'again', now);
    expect(state.ease).toBeGreaterThanOrEqual(1.3);
  });

  it('"easy" extends the interval further than "good"', () => {
    const now = new Date('2024-01-01T00:00:00.000Z');
    let goodState = INITIAL_SCHEDULING_STATE;
    goodState = review(goodState, 'good', now);
    goodState = review(goodState, 'good', now);
    const goodNext = review(goodState, 'good', now);

    let easyState = INITIAL_SCHEDULING_STATE;
    easyState = review(easyState, 'good', now);
    easyState = review(easyState, 'good', now);
    const easyNext = review(easyState, 'easy', now);

    expect(easyNext.interval).toBeGreaterThan(goodNext.interval);
  });

  it('marks a card mastered after enough successful, spaced-out reviews', () => {
    const now = new Date('2024-01-01T00:00:00.000Z');
    let state = INITIAL_SCHEDULING_STATE;
    for (let i = 0; i < 5; i++) state = review(state, 'good', now);
    expect(statusOf(state, now)).toBe('mastered');
  });

  it('is due again once the due date has passed', () => {
    const now = new Date('2024-01-01T00:00:00.000Z');
    const state = review(INITIAL_SCHEDULING_STATE, 'good', now);
    const later = new Date('2024-01-03T00:00:00.000Z');
    expect(isDue(state, later)).toBe(true);
    expect(isDue(state, now)).toBe(false);
  });
});
