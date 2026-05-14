const mockBack = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockBack }),
}));

jest.mock('@/lib/supabase/auth-context', () => ({
  useAuth: jest.fn().mockReturnValue({
    session: { access_token: 'test-token' },
  }),
}));

global.fetch = jest.fn();

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import MacroDisplayScreen from '@/app/(app)/settings/macro-display';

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

describe('MacroDisplayScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(defaultProfile),
    });
  });

  it('renders the screen title', async () => {
    const { getByText } = render(<MacroDisplayScreen />);
    await waitFor(() => {
      expect(getByText('Exibição de macros')).toBeTruthy();
    });
  });

  it('renders all macro toggle options', async () => {
    const { getByTestId } = render(<MacroDisplayScreen />);
    await waitFor(() => {
      expect(getByTestId('toggle-calories')).toBeTruthy();
      expect(getByTestId('toggle-protein')).toBeTruthy();
      expect(getByTestId('toggle-carbs')).toBeTruthy();
      expect(getByTestId('toggle-fat')).toBeTruthy();
      expect(getByTestId('toggle-sodium')).toBeTruthy();
      expect(getByTestId('toggle-fiber')).toBeTruthy();
    });
  });

  it('loads profile and shows enabled macros based on fetched data', async () => {
    const { getByTestId } = render(<MacroDisplayScreen />);
    await waitFor(() => {
      // Calories enabled by default
      expect(getByTestId('toggle-calories')).toBeTruthy();
    });
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/users/profile'),
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('renders simple mode section with macro radio buttons', async () => {
    const { getByTestId } = render(<MacroDisplayScreen />);
    await waitFor(() => {
      expect(getByTestId('simple-mode-section')).toBeTruthy();
    });
  });

  it('renders save button', async () => {
    const { getByTestId } = render(<MacroDisplayScreen />);
    await waitFor(() => {
      expect(getByTestId('save-button')).toBeTruthy();
    });
  });

  it('renders back button and navigates back on press', async () => {
    const { getByTestId } = render(<MacroDisplayScreen />);
    await waitFor(() => {
      expect(getByTestId('back-button')).toBeTruthy();
    });
    fireEvent.press(getByTestId('back-button'));
    expect(mockBack).toHaveBeenCalled();
  });

  it('calls PATCH /api/v1/users/profile when save is pressed', async () => {
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(defaultProfile),
      })
      .mockResolvedValueOnce({ ok: true });

    const { getByTestId } = render(<MacroDisplayScreen />);
    await waitFor(() => {
      expect(getByTestId('save-button')).toBeTruthy();
    });

    await act(async () => {
      fireEvent.press(getByTestId('save-button'));
    });

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1/users/profile'),
        expect.objectContaining({ method: 'PATCH' }),
      );
    });
  });

  it('navigates back after successful save', async () => {
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(defaultProfile),
      })
      .mockResolvedValueOnce({ ok: true });

    const { getByTestId } = render(<MacroDisplayScreen />);
    await waitFor(() => expect(getByTestId('save-button')).toBeTruthy());

    await act(async () => {
      fireEvent.press(getByTestId('save-button'));
    });

    await waitFor(() => expect(mockBack).toHaveBeenCalled());
  });

  it('shows error message when at least one macro is not enabled', async () => {
    // Profile with all macros disabled (invalid state — server would reject)
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          ...defaultProfile,
          macroVisibility: {
            calories: false,
            protein: false,
            carbs: false,
            fat: false,
            sodium: false,
            fiber: false,
          },
        }),
    });

    const { getByTestId, queryByText } = render(<MacroDisplayScreen />);

    // Wait for profile to load (useEffect completes)
    await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(getByTestId('save-button')).toBeTruthy());

    await act(async () => {
      fireEvent.press(getByTestId('save-button'));
    });

    await waitFor(() => {
      expect(queryByText(/pelo menos um macro/i)).toBeTruthy();
    });
  });
});
