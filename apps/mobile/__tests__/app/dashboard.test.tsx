jest.mock('@/lib/supabase/auth-context', () => ({
  useAuth: jest.fn().mockReturnValue({
    session: { access_token: 'test-token' },
  }),
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  Link: ({ children }: { children: React.ReactNode }) => children,
}));

global.fetch = jest.fn();

import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import DashboardScreen from '@/app/(app)/index';

const mockFetch = global.fetch as jest.Mock;

const defaultProfile = {
  id: 'user-id',
  plan: 'free',
  createdAt: '2026-05-01T00:00:00Z',
  macroVisibility: {
    calories: true,
    protein: true,
    carbs: true,
    fat: true,
    sodium: false,
    fiber: false,
  },
};

describe('DashboardScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(defaultProfile),
    });
  });

  it('renders without crashing', async () => {
    const { toJSON } = render(<DashboardScreen />);
    await waitFor(() => {
      expect(toJSON()).toBeTruthy();
    });
  });

  it('fetches user profile on mount', async () => {
    render(<DashboardScreen />);
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1/users/profile'),
        expect.objectContaining({ method: 'GET' }),
      );
    });
  });

  it('renders macro progress bars for enabled macros', async () => {
    const { getByTestId } = render(<DashboardScreen />);
    await waitFor(() => {
      expect(getByTestId('macro-bar-calories')).toBeTruthy();
      expect(getByTestId('macro-bar-protein')).toBeTruthy();
      expect(getByTestId('macro-bar-carbs')).toBeTruthy();
      expect(getByTestId('macro-bar-fat')).toBeTruthy();
    });
  });

  it('does not render sodium bar when sodium is disabled', async () => {
    const { queryByTestId } = render(<DashboardScreen />);
    await waitFor(() => {
      expect(queryByTestId('macro-bar-sodium')).toBeNull();
    });
  });

  it('renders simple mode when only one macro is enabled', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          ...defaultProfile,
          macroVisibility: {
            calories: false,
            protein: false,
            carbs: true,
            fat: false,
            sodium: false,
            fiber: false,
          },
        }),
    });

    const { getByTestId } = render(<DashboardScreen />);
    await waitFor(() => {
      expect(getByTestId('simple-mode-display')).toBeTruthy();
    });
  });

  it('renders settings link for macro configuration', async () => {
    const { getByTestId } = render(<DashboardScreen />);
    await waitFor(() => {
      expect(getByTestId('macro-settings-link')).toBeTruthy();
    });
  });
});
