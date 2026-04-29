import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SignupForm from '@/components/auth/SignupForm';
import LoginForm from '@/components/auth/LoginForm';
import { getSession ,getUsers,safeGet} from '@/lib/storage';
import { signUp } from '@/lib/auth';

const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: vi.fn() }),
  usePathname: () => '/',
}));

describe('auth flow', () => {
  beforeEach(() => {
    localStorage.clear();
    mockPush.mockClear();
  });

  it('submits the signup form and creates a session', async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(
      screen.getByTestId('auth-signup-email'),
      'test@example.com'
    );
    await user.type(screen.getByTestId('auth-signup-password'), 'password123');
    await user.click(screen.getByTestId('auth-signup-submit'));

    await waitFor(() => {
      const session = getSession();
      expect(session).not.toBeNull();
      expect(session?.email).toBe('test@example.com');
    });

    expect(mockPush).toHaveBeenCalledWith('/dashboard');
  });

  it('shows an error for duplicate signup email', async () => {
    const user = userEvent.setup();

    // Pre-create the user
    signUp('existing@example.com', 'pass123');

    render(<SignupForm />);
    await user.type(
      screen.getByTestId('auth-signup-email'),
      'existing@example.com'
    );
    await user.type(screen.getByTestId('auth-signup-password'), 'anypassword');
    await user.click(screen.getByTestId('auth-signup-submit'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('User already exists');
    });
  });

  it('submits the login form and stores the active session', async () => {
    const user = userEvent.setup();

    // Create user first
    signUp('login@example.com', 'securepassword');
    localStorage.removeItem('habit-tracker-session'); // Clear session from signup

    render(<LoginForm />);
    await user.type(
      screen.getByTestId('auth-login-email'),
      'login@example.com'
    );
    await user.type(
      screen.getByTestId('auth-login-password'),
      'securepassword'
    );
    await user.click(screen.getByTestId('auth-login-submit'));

    await waitFor(() => {
      const session = getSession();
      expect(session).not.toBeNull();
      expect(session?.email).toBe('login@example.com');
    });

    expect(mockPush).toHaveBeenCalledWith('/dashboard');
  });

  it('shows an error for invalid login credentials', async () => {
    const user = userEvent.setup();

    render(<LoginForm />);
    await user.type(
      screen.getByTestId('auth-login-email'),
      'nobody@example.com'
    );
    await user.type(screen.getByTestId('auth-login-password'), 'wrongpass');
    await user.click(screen.getByTestId('auth-login-submit'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Invalid email or password'
      );
    });
  });
});
