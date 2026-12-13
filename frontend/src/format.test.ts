import { describe, expect, it } from 'vitest';
import { timeLeft } from './format';

describe('timeLeft', () => {
  const now = Date.parse('2026-01-01T00:00:00Z');
  it('splits the wait into days, hours and minutes', () => {
    expect(timeLeft('2026-01-03T05:30:00Z', now)).toEqual({ days: 2, hours: 5, minutes: 30 });
  });
  it('never goes below zero', () => {
    expect(timeLeft('2025-12-31T00:00:00Z', now)).toEqual({ days: 0, hours: 0, minutes: 0 });
  });
});
