import { describe, expect, it } from 'vitest';
import { clampTimerSeconds, MIN_TIMER_SECONDS } from './progress';

describe('clampTimerSeconds', () => {
  it('never lets a question run out at once', () => {
    expect(clampTimerSeconds(0)).toBe(MIN_TIMER_SECONDS);
    expect(clampTimerSeconds(-30)).toBe(MIN_TIMER_SECONDS);
    expect(clampTimerSeconds(9)).toBe(MIN_TIMER_SECONDS);
  });

  it('keeps a valid time and rounds to whole seconds', () => {
    expect(clampTimerSeconds(90)).toBe(90);
    expect(clampTimerSeconds(90.6)).toBe(91);
  });

  it('falls back when the input is not a number', () => {
    expect(clampTimerSeconds(NaN)).toBe(120);
    expect(clampTimerSeconds(Infinity, 60)).toBe(60);
  });
});
