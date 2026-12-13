import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthPage } from './AuthPage';

afterEach(cleanup);
const password = () => screen.getByLabelText('Password') as HTMLInputElement;

describe('AuthPage', () => {
  it('switches between signing in and creating an account', () => {
    render(<AuthPage onLogin={vi.fn()} />, { wrapper: MemoryRouter });
    expect(screen.queryByLabelText('Name')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(screen.getByLabelText('Name')).toBeTruthy();
  });

  it('can reveal the password', () => {
    render(<AuthPage onLogin={vi.fn()} />, { wrapper: MemoryRouter });
    expect(password().type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password().type).toBe('text');
  });
});
