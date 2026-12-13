import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { timeLeft } from '../format';
import { HomePage } from './HomePage';

afterEach(cleanup);

describe('HomePage', () => {
  it('sends visitors to the events page', () => {
    render(<MemoryRouter><HomePage loggedIn={false} /></MemoryRouter>);
    const link = screen.getAllByRole('link', { name: /explore events/i })[0];
    expect(link.getAttribute('href')).toBe('/events');
  });
});

describe('timeLeft', () => {
  const now = Date.parse('2026-01-01T00:00:00Z');
  it('splits the wait into days, hours and minutes', () => {
    expect(timeLeft('2026-01-03T05:30:00Z', now)).toEqual({ days: 2, hours: 5, minutes: 30 });
  });
  it('never goes below zero', () => {
    expect(timeLeft('2025-12-31T00:00:00Z', now)).toEqual({ days: 0, hours: 0, minutes: 0 });
  });
});
