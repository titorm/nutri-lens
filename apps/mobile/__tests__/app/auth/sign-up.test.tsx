jest.mock('@/lib/supabase/auth', () => ({
  signUpWithEmail: jest.fn(),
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
import SignUpScreen from '@/app/(auth)/sign-up';
import { signUpWithEmail, signInWithGoogle } from '@/lib/supabase/auth';

const mockSignUp = signUpWithEmail as jest.Mock;
const mockGoogleSignIn = signInWithGoogle as jest.Mock;

describe('SignUpScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders email and password fields', () => {
    const { getByTestId } = render(<SignUpScreen />);
    expect(getByTestId('email-input')).toBeTruthy();
    expect(getByTestId('password-input')).toBeTruthy();
  });

  it('renders Google sign-in button', () => {
    const { getByTestId } = render(<SignUpScreen />);
    expect(getByTestId('google-signin-btn')).toBeTruthy();
  });

  it('shows error on invalid email format', async () => {
    const { getByTestId, getByText } = render(<SignUpScreen />);

    fireEvent.changeText(getByTestId('email-input'), 'bad-email');
    fireEvent.changeText(getByTestId('password-input'), 'password123');
    fireEvent.press(getByTestId('submit-btn'));

    await waitFor(() => {
      expect(getByText(/invalid email/i)).toBeTruthy();
    });

    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it('shows error when password is under 8 characters', async () => {
    const { getByTestId, getByText } = render(<SignUpScreen />);

    fireEvent.changeText(getByTestId('email-input'), 'user@example.com');
    fireEvent.changeText(getByTestId('password-input'), 'short');
    fireEvent.press(getByTestId('submit-btn'));

    await waitFor(() => {
      expect(getByText('Password must be at least 8 characters')).toBeTruthy();
    });

    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it('calls signUpWithEmail on valid form', async () => {
    mockSignUp.mockResolvedValue({ user: { id: 'uid-1' }, session: null, error: null });
    const { getByTestId } = render(<SignUpScreen />);

    fireEvent.changeText(getByTestId('email-input'), 'user@example.com');
    fireEvent.changeText(getByTestId('password-input'), 'password123');

    await act(async () => {
      fireEvent.press(getByTestId('submit-btn'));
    });

    expect(mockSignUp).toHaveBeenCalledWith('user@example.com', 'password123');
  });

  it('shows error when email is already in use', async () => {
    mockSignUp.mockResolvedValue({
      user: null,
      session: null,
      error: { message: 'User already registered' },
    });

    const { getByTestId, getByText } = render(<SignUpScreen />);
    fireEvent.changeText(getByTestId('email-input'), 'existing@example.com');
    fireEvent.changeText(getByTestId('password-input'), 'password123');

    await act(async () => {
      fireEvent.press(getByTestId('submit-btn'));
    });

    await waitFor(() => {
      expect(getByText('Email already in use')).toBeTruthy();
    });
  });

  it('calls signInWithGoogle on Google button press', async () => {
    mockGoogleSignIn.mockResolvedValue({ error: null });
    const { getByTestId } = render(<SignUpScreen />);

    await act(async () => {
      fireEvent.press(getByTestId('google-signin-btn'));
    });

    expect(mockGoogleSignIn).toHaveBeenCalled();
  });
});
