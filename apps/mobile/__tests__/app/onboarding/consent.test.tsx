const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));

jest.mock('@/lib/supabase/auth-context', () => ({
  useAuth: jest.fn().mockReturnValue({
    session: { access_token: 'test-token' },
  }),
}));

global.fetch = jest.fn();

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import ConsentScreen from '@/app/(app)/onboarding/consent';

const mockFetch = global.fetch as jest.Mock;

describe('ConsentScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetch.mockResolvedValue({ ok: true });
  });

  it('renders consent information with data collected list', () => {
    const { getByText } = render(<ConsentScreen />);
    expect(getByText('Seus dados, sua privacidade')).toBeTruthy();
    expect(getByText('O que coletamos')).toBeTruthy();
    expect(getByText('Por que coletamos')).toBeTruthy();
    expect(getByText(/Seus direitos/)).toBeTruthy();
  });

  it('renders consent and decline buttons', () => {
    const { getByTestId } = render(<ConsentScreen />);
    expect(getByTestId('consent-agree-button')).toBeTruthy();
    expect(getByTestId('consent-decline-button')).toBeTruthy();
  });

  it('renders privacy policy link', () => {
    const { getByTestId } = render(<ConsentScreen />);
    expect(getByTestId('privacy-policy-link')).toBeTruthy();
  });

  it('navigates to privacy-policy when link is pressed', () => {
    const { getByTestId } = render(<ConsentScreen />);
    fireEvent.press(getByTestId('privacy-policy-link'));
    expect(mockPush).toHaveBeenCalledWith('/privacy-policy');
  });

  it('calls consent API and navigates to profile on agree', async () => {
    const { getByTestId } = render(<ConsentScreen />);

    await act(async () => {
      fireEvent.press(getByTestId('consent-agree-button'));
    });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/users/consent'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer test-token' }),
        body: JSON.stringify({ consentVersion: 'v1.0-2026' }),
      }),
    );

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/(app)/onboarding/profile');
    });
  });

  it('shows error message when API call fails', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false });

    const { getByTestId, getByText } = render(<ConsentScreen />);

    await act(async () => {
      fireEvent.press(getByTestId('consent-agree-button'));
    });

    await waitFor(() => {
      expect(getByText(/Não foi possível registrar/)).toBeTruthy();
    });

    expect(mockPush).not.toHaveBeenCalled();
  });

  it('shows no-consent modal when decline button is pressed', async () => {
    const { getByTestId } = render(<ConsentScreen />);

    fireEvent.press(getByTestId('consent-decline-button'));

    await waitFor(() => {
      expect(getByTestId('limited-mode-button')).toBeTruthy();
      expect(getByTestId('exit-app-button')).toBeTruthy();
    });
  });

  it('navigates to limited-mode and calls refusal API when limited mode is chosen', async () => {
    const { getByTestId } = render(<ConsentScreen />);

    fireEvent.press(getByTestId('consent-decline-button'));

    await waitFor(() => {
      expect(getByTestId('limited-mode-button')).toBeTruthy();
    });

    await act(async () => {
      fireEvent.press(getByTestId('limited-mode-button'));
    });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/users/consent/refusal'),
      expect.objectContaining({ method: 'POST' }),
    );
    expect(mockReplace).toHaveBeenCalledWith('/(app)/limited-mode');
  });

  it('navigates to sign-in and calls refusal API when exit app is chosen', async () => {
    const { getByTestId } = render(<ConsentScreen />);

    fireEvent.press(getByTestId('consent-decline-button'));

    await waitFor(() => {
      expect(getByTestId('exit-app-button')).toBeTruthy();
    });

    await act(async () => {
      fireEvent.press(getByTestId('exit-app-button'));
    });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/users/consent/refusal'),
      expect.objectContaining({ method: 'POST' }),
    );
    expect(mockReplace).toHaveBeenCalledWith('/(auth)/sign-in');
  });

  it('shows session expired error when session is null and agree is pressed', async () => {
    const { useAuth } = require('@/lib/supabase/auth-context');
    useAuth.mockReturnValueOnce({ session: null });

    const { getByTestId, getByText } = render(<ConsentScreen />);
    fireEvent.press(getByTestId('consent-agree-button'));

    await waitFor(() => {
      expect(getByText(/Sessão expirada/)).toBeTruthy();
    });

    expect(mockFetch).not.toHaveBeenCalled();
  });
});
