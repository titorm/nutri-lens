const mockBack = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockBack }),
}));

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import PrivacyPolicyScreen from '@/app/privacy-policy';

describe('PrivacyPolicyScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders privacy policy title', () => {
    const { getByText } = render(<PrivacyPolicyScreen />);
    expect(getByText('Política de Privacidade')).toBeTruthy();
  });

  it('renders LGPD article 18 rights section', () => {
    const { getByText } = render(<PrivacyPolicyScreen />);
    expect(getByText(/Seus direitos.*Art\. 18/)).toBeTruthy();
  });

  it('renders back button and navigates back on press', () => {
    const { getByTestId } = render(<PrivacyPolicyScreen />);
    const backButton = getByTestId('privacy-policy-back');
    expect(backButton).toBeTruthy();
    fireEvent.press(backButton);
    expect(mockBack).toHaveBeenCalled();
  });

  it('renders without requiring auth session', () => {
    // Ensures component renders with no auth context
    expect(() => render(<PrivacyPolicyScreen />)).not.toThrow();
  });
});
