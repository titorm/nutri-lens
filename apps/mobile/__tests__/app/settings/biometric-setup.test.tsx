import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';

const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockBack }),
}));

jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn().mockResolvedValue(true),
  isEnrolledAsync: jest.fn().mockResolvedValue(true),
}));

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn().mockResolvedValue(null),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@/lib/auth/biometric', () => ({
  isBiometricEnabled: jest.fn().mockResolvedValue(false),
  setBiometricEnabled: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: jest.fn().mockReturnValue({
      update: jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({ error: null }),
      }),
    }),
    auth: {
      getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'user-123' } } }),
    },
  },
}));

import * as LocalAuthentication from 'expo-local-authentication';
import { isBiometricEnabled, setBiometricEnabled } from '@/lib/auth/biometric';
import BiometricSetupScreen from '@/app/(app)/settings/biometric-setup';

const mockHasHardware = LocalAuthentication.hasHardwareAsync as jest.Mock;
const mockIsEnrolled = LocalAuthentication.isEnrolledAsync as jest.Mock;
const mockIsBiometricEnabled = isBiometricEnabled as jest.Mock;
const mockSetBiometricEnabled = setBiometricEnabled as jest.Mock;

describe('BiometricSetupScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockHasHardware.mockResolvedValue(true);
    mockIsEnrolled.mockResolvedValue(true);
    mockIsBiometricEnabled.mockResolvedValue(false);
  });

  it('renders enable button and skip button when biometric available and not enabled', async () => {
    const { getByTestId } = render(<BiometricSetupScreen />);
    await waitFor(() => {
      expect(getByTestId('biometric-enable-btn')).toBeTruthy();
      expect(getByTestId('biometric-skip-btn')).toBeTruthy();
    });
  });

  it('renders disable button when biometric is already enabled', async () => {
    mockIsBiometricEnabled.mockResolvedValue(true);
    const { getByTestId } = render(<BiometricSetupScreen />);
    await waitFor(() => {
      expect(getByTestId('biometric-disable-btn')).toBeTruthy();
    });
  });

  it('calls setBiometricEnabled(true) and goes back when enable pressed', async () => {
    const { getByTestId } = render(<BiometricSetupScreen />);
    await waitFor(() => getByTestId('biometric-enable-btn'));
    fireEvent.press(getByTestId('biometric-enable-btn'));
    await waitFor(() => {
      expect(mockSetBiometricEnabled).toHaveBeenCalledWith(true);
      expect(mockBack).toHaveBeenCalled();
    });
  });

  it('goes back without changes when skip pressed', async () => {
    const { getByTestId } = render(<BiometricSetupScreen />);
    await waitFor(() => getByTestId('biometric-skip-btn'));
    fireEvent.press(getByTestId('biometric-skip-btn'));
    expect(mockBack).toHaveBeenCalled();
  });

  it('shows no-hardware message when device lacks biometric support', async () => {
    mockHasHardware.mockResolvedValue(false);
    const { getByTestId } = render(<BiometricSetupScreen />);
    await waitFor(() => {
      expect(getByTestId('biometric-unavailable-msg')).toBeTruthy();
    });
  });

  it('shows not-enrolled message when hardware available but no biometrics enrolled', async () => {
    mockHasHardware.mockResolvedValue(true);
    mockIsEnrolled.mockResolvedValue(false);
    const { getByTestId } = render(<BiometricSetupScreen />);
    await waitFor(() => {
      expect(getByTestId('biometric-unavailable-msg')).toBeTruthy();
    });
  });
});
