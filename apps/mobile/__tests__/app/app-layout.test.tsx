import React from 'react';
import { render } from '@testing-library/react-native';

jest.mock('expo-router', () => ({
  Stack: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
}));

import AppLayout from '../../app/(app)/_layout';

describe('AppLayout', () => {
  it('renders without crashing', () => {
    expect(() => render(<AppLayout />)).not.toThrow();
  });
});
