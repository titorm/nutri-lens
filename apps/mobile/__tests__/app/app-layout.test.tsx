import React from 'react';
import { render } from '@testing-library/react-native';

jest.mock('expo-router', () => ({
  Stack: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
  useRouter: () => ({ replace: jest.fn() }),
}));

jest.mock('@/lib/auth/biometric', () => ({
  isBiometricEnabled: jest.fn().mockResolvedValue(false),
  promptBiometric: jest.fn().mockResolvedValue({ success: true }),
}));

jest.mock('expo-local-authentication');

import AppLayout from '../../app/(app)/_layout';

describe('AppLayout', () => {
  it('renders without crashing', () => {
    expect(() => render(<AppLayout />)).not.toThrow();
  });
});
