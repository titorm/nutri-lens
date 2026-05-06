import React from 'react';
import { render } from '@testing-library/react-native';
import { Text } from 'react-native';
import { BlurCard } from '@/components/ui/BlurCard';

describe('BlurCard', () => {
  it('renders children', () => {
    const { getByText } = render(
      <BlurCard>
        <Text>Dashboard</Text>
      </BlurCard>,
    );
    expect(getByText('Dashboard')).toBeTruthy();
  });

  it('renders BlurView wrapper', () => {
    const { getByTestId } = render(
      <BlurCard>
        <Text>Content</Text>
      </BlurCard>,
    );
    expect(getByTestId('blur-view')).toBeTruthy();
  });

  it('accepts custom intensity', () => {
    const { getByText } = render(
      <BlurCard intensity={40}>
        <Text>Custom intensity</Text>
      </BlurCard>,
    );
    expect(getByText('Custom intensity')).toBeTruthy();
  });
});
