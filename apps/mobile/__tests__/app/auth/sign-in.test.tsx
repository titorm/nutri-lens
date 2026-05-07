jest.mock('@/lib/supabase/auth', () => ({
  signInWithEmail: jest.fn(),
  signInWithGoogle: jest.fn(),
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: jest.fn() }),
  Link: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock('@/lib/supabase/auth-context', () => ({
  useAuth: jest.fn().mockReturnValue({ user: null, session: null }),
}));

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import SignInScreen from '@/app/(auth)/sign-in';
import { signInWithEmail, signInWithGoogle } from '@/lib/supabase/auth';

const mockSignIn = signInWithEmail as jest.Mock;
const mockGoogleSignIn = signInWithGoogle as jest.Mock;

describe('SignInScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders email and password fields', () => {
    const { getByTestId } = render(<SignInScreen />);
    expect(getByTestId('email-input')).toBeTruthy();
    expect(getByTestId('password-input')).toBeTruthy();
  });

  it('renders sign in with Google button', () => {
    const { getByTestId } = render(<SignInScreen />);
    expect(getByTestId('google-signin-btn')).toBeTruthy();
  });

  it('shows email validation error on invalid email', async () => {
    const { getByTestId, getByText } = render(<SignInScreen />);

    fireEvent.changeText(getByTestId('email-input'), 'not-an-email');
    fireEvent.changeText(getByTestId('password-input'), 'password123');
    fireEvent.press(getByTestId('submit-btn'));

    await waitFor(() => {
      expect(getByText(/invalid email/i)).toBeTruthy();
    });

    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('shows password validation error on short password', async () => {
    const { getByTestId, getByText } = render(<SignInScreen />);

    fireEvent.changeText(getByTestId('email-input'), 'user@example.com');
    fireEvent.changeText(getByTestId('password-input'), '1234567');
    fireEvent.press(getByTestId('submit-btn'));

    await waitFor(() => {
      expect(getByText('Password must be at least 8 characters')).toBeTruthy();
    });

    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('calls signInWithEmail when form is valid', async () => {
    mockSignIn.mockResolvedValue({ user: null, session: null, error: null });
    const { getByTestId } = render(<SignInScreen />);

    fireEvent.changeText(getByTestId('email-input'), 'user@example.com');
    fireEvent.changeText(getByTestId('password-input'), 'password123');

    await act(async () => {
      fireEvent.press(getByTestId('submit-btn'));
    });

    expect(mockSignIn).toHaveBeenCalledWith('user@example.com', 'password123');
  });

  it('shows error message on invalid credentials', async () => {
    mockSignIn.mockResolvedValue({
      user: null,
      session: null,
      error: { message: 'Invalid login credentials' },
    });

    const { getByTestId, getByText } = render(<SignInScreen />);

    fireEvent.changeText(getByTestId('email-input'), 'user@example.com');
    fireEvent.changeText(getByTestId('password-input'), 'wrongpass1');

    await act(async () => {
      fireEvent.press(getByTestId('submit-btn'));
    });

    await waitFor(() => {
      expect(getByText('Invalid email or password')).toBeTruthy();
    });
  });

  it('calls signInWithGoogle on Google button press', async () => {
    mockGoogleSignIn.mockResolvedValue({ error: null });
    const { getByTestId } = render(<SignInScreen />);

    await act(async () => {
      fireEvent.press(getByTestId('google-signin-btn'));
    });

    expect(mockGoogleSignIn).toHaveBeenCalled();
  });
});
