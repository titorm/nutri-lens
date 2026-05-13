import React from 'react';
import { render, waitFor, act } from '@testing-library/react-native';
import { AppState } from 'react-native';

const mockReplace = jest.fn();
jest.mock('expo-router', () => ({
  Stack: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
  useRouter: () => ({ replace: mockReplace }),
}));

jest.mock('@/lib/auth/biometric', () => ({
  isBiometricEnabled: jest.fn().mockResolvedValue(true),
  promptBiometric: jest.fn().mockResolvedValue({ success: true }),
}));

jest.mock('expo-local-authentication');

import { isBiometricEnabled } from '@/lib/auth/biometric';
import AppLayout from '../../app/(app)/_layout';

const mockIsBiometricEnabled = isBiometricEnabled as jest.Mock;

describe('AppLayout biometric lock', () => {
  let appStateListener: ((state: string) => void) | undefined;

  beforeEach(() => {
    jest.clearAllMocks();
    mockIsBiometricEnabled.mockResolvedValue(true);

    jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, handler) => {
      appStateListener = handler as (state: string) => void;
      return { remove: jest.fn() };
    });
  });

  afterEach(() => {
    appStateListener = undefined;
  });

  it('renders without crashing', async () => {
    const { queryByTestId } = render(<AppLayout />);
    await waitFor(() => expect(queryByTestId).toBeDefined());
  });

  it('shows lock screen on cold-start when biometric is enabled', async () => {
    // Cold-start: lastActiveAt is null → lock regardless of elapsed time
    const { getByTestId } = render(<AppLayout />);
    await waitFor(() => {
      expect(getByTestId('biometric-lock-screen')).toBeTruthy();
    });
  });

  it('does NOT show lock screen on cold-start when biometric is disabled', async () => {
    mockIsBiometricEnabled.mockResolvedValue(false);
    const { queryByTestId } = render(<AppLayout />);
    // Wait for async checkAndLock to settle
    await act(async () => {});
    expect(queryByTestId('biometric-lock-screen')).toBeNull();
  });

  it('shows lock screen when app returns active after >5min with biometric enabled', async () => {
    const { getByTestId } = render(<AppLayout />);

    // Simulate background transition to set lastActiveAt
    await act(async () => {
      appStateListener?.('background');
    });

    const realNow = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(realNow + 6 * 60 * 1000);

    await act(async () => {
      appStateListener?.('active');
    });

    await waitFor(() => {
      expect(getByTestId('biometric-lock-screen')).toBeTruthy();
    });
    jest.spyOn(Date, 'now').mockRestore();
  });

  it('does NOT show lock screen if app returns active within 5 min', async () => {
    mockIsBiometricEnabled
      .mockResolvedValueOnce(false) // cold-start → no lock
      .mockResolvedValue(true);     // subsequent AppState checks

    const { queryByTestId } = render(<AppLayout />);

    await act(async () => {
      appStateListener?.('background');
    });

    // Only 1 minute elapsed — below threshold
    const realNow = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(realNow + 1 * 60 * 1000);

    await act(async () => {
      appStateListener?.('active');
    });

    await waitFor(() => {
      expect(queryByTestId('biometric-lock-screen')).toBeNull();
    });
    jest.spyOn(Date, 'now').mockRestore();
  });
});
