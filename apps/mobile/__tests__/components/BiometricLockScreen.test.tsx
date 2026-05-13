import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';

jest.mock('expo-local-authentication', () => ({
  authenticateAsync: jest.fn().mockResolvedValue({ success: true }),
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: jest.fn() }),
}));

import * as LocalAuthentication from 'expo-local-authentication';
import BiometricLockScreen from '@/components/BiometricLockScreen';

const mockAuthenticate = LocalAuthentication.authenticateAsync as jest.Mock;

describe('BiometricLockScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuthenticate.mockResolvedValue({ success: true });
  });

  it('renders unlock button', () => {
    const onUnlock = jest.fn();
    const { getByTestId } = render(<BiometricLockScreen onUnlock={onUnlock} onFallback={jest.fn()} />);
    expect(getByTestId('biometric-unlock-btn')).toBeTruthy();
  });

  it('calls onUnlock when authentication succeeds', async () => {
    const onUnlock = jest.fn();
    const { getByTestId } = render(<BiometricLockScreen onUnlock={onUnlock} onFallback={jest.fn()} />);
    fireEvent.press(getByTestId('biometric-unlock-btn'));
    await waitFor(() => expect(onUnlock).toHaveBeenCalled());
  });

  it('does not show password fallback before 3 failures', async () => {
    mockAuthenticate.mockResolvedValue({ success: false, error: 'user_cancel' });
    const { getByTestId, queryByTestId } = render(
      <BiometricLockScreen onUnlock={jest.fn()} onFallback={jest.fn()} />,
    );
    // 2 failures — no fallback yet (simulate via direct state, bypass debounce by calling handler)
    await act(async () => { fireEvent.press(getByTestId('biometric-unlock-btn')); });
    await act(async () => { fireEvent.press(getByTestId('biometric-unlock-btn')); });
    expect(queryByTestId('password-fallback-btn')).toBeNull();
  });

  it('shows password fallback after 3 failures', async () => {
    mockAuthenticate.mockResolvedValue({ success: false, error: 'user_cancel' });
    const { getByTestId } = render(<BiometricLockScreen onUnlock={jest.fn()} onFallback={jest.fn()} />);
    await act(async () => { fireEvent.press(getByTestId('biometric-unlock-btn')); });
    await act(async () => { fireEvent.press(getByTestId('biometric-unlock-btn')); });
    await act(async () => { fireEvent.press(getByTestId('biometric-unlock-btn')); });
    await waitFor(() => {
      expect(getByTestId('password-fallback-btn')).toBeTruthy();
    });
  });

  it('calls onFallback when password fallback is pressed', async () => {
    mockAuthenticate.mockResolvedValue({ success: false, error: 'user_cancel' });
    const onFallback = jest.fn();
    const { getByTestId } = render(<BiometricLockScreen onUnlock={jest.fn()} onFallback={onFallback} />);
    await act(async () => { fireEvent.press(getByTestId('biometric-unlock-btn')); });
    await act(async () => { fireEvent.press(getByTestId('biometric-unlock-btn')); });
    await act(async () => { fireEvent.press(getByTestId('biometric-unlock-btn')); });
    await waitFor(() => getByTestId('password-fallback-btn'));
    fireEvent.press(getByTestId('password-fallback-btn'));
    expect(onFallback).toHaveBeenCalled();
  });
});
