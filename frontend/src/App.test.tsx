import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './App';

afterEach(cleanup);
const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

describe('App layout for a logged-out visitor', () => {
  it('shows the navigation bar on the home page', () => {
    open('/');
    expect(screen.queryByRole('navigation')).not.toBeNull();
  });
  it.each(['/login', '/events', '/bookings'])('shows only the sign-in screen at %s', (path) => {
    open(path);
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.getByRole('link', { name: /back to home/i }).getAttribute('href')).toBe('/');
  });
});
