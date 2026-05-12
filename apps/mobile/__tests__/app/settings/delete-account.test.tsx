const mockBack = jest.fn();
const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockBack, replace: mockReplace }),
}));

jest.mock('@/lib/supabase/auth-context', () => ({
  useAuth: jest.fn().mockReturnValue({
    session: { access_token: 'test-token' },
  }),
}));

jest.mock('@/lib/supabase/auth', () => ({
  signOut: jest.fn().mockResolvedValue({ error: null }),
}));

global.fetch = jest.fn();

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import DeleteAccountScreen from '@/app/(app)/settings/delete-account';
import { signOut } from '@/lib/supabase/auth';

const mockFetch = global.fetch as jest.Mock;
const mockSignOut = signOut as jest.Mock;

describe('DeleteAccountScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetch.mockResolvedValue({ ok: true });
  });

  it('renders first confirmation step with irreversible warning', () => {
    const { getByText } = render(<DeleteAccountScreen />);
    expect(getByText('Deletar conta')).toBeTruthy();
    expect(getByText(/irreversível/i)).toBeTruthy();
  });

  it('renders cancel button on first step', () => {
    const { getByTestId } = render(<DeleteAccountScreen />);
    expect(getByTestId('delete-account-cancel')).toBeTruthy();
  });

  it('navigates back when cancel is pressed', () => {
    const { getByTestId } = render(<DeleteAccountScreen />);
    fireEvent.press(getByTestId('delete-account-cancel'));
    expect(mockBack).toHaveBeenCalled();
  });

  it('advances to type-delete step when confirm-intent is pressed', () => {
    const { getByTestId, getByText } = render(<DeleteAccountScreen />);

    fireEvent.press(getByTestId('delete-account-confirm-intent'));

    expect(getByText('Confirmação final')).toBeTruthy();
    expect(getByTestId('delete-confirm-input')).toBeTruthy();
  });

  it('DELETE input must match exactly — button disabled otherwise', () => {
    const { getByTestId } = render(<DeleteAccountScreen />);
    fireEvent.press(getByTestId('delete-account-confirm-intent'));

    const input = getByTestId('delete-confirm-input');
    fireEvent.changeText(input, 'delete');

    const finalBtn = getByTestId('delete-account-final-confirm');
    expect(finalBtn.props.accessibilityState?.disabled).toBe(true);
  });

  it('enables final delete button when DELETE is typed correctly', () => {
    const { getByTestId } = render(<DeleteAccountScreen />);
    fireEvent.press(getByTestId('delete-account-confirm-intent'));

    fireEvent.changeText(getByTestId('delete-confirm-input'), 'DELETE');

    const finalBtn = getByTestId('delete-account-final-confirm');
    expect(finalBtn.props.accessibilityState?.disabled).toBeFalsy();
  });

  it('calls DELETE /api/v1/users/account and signs out on success', async () => {
    const { getByTestId } = render(<DeleteAccountScreen />);
    fireEvent.press(getByTestId('delete-account-confirm-intent'));
    fireEvent.changeText(getByTestId('delete-confirm-input'), 'DELETE');

    await act(async () => {
      fireEvent.press(getByTestId('delete-account-final-confirm'));
    });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/users/account'),
      expect.objectContaining({
        method: 'DELETE',
        headers: expect.objectContaining({ Authorization: 'Bearer test-token' }),
      }),
    );

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalled();
      expect(mockReplace).toHaveBeenCalledWith('/(auth)/sign-in');
    });
  });

  it('shows error message when API call fails', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false });

    const { getByTestId, getByText } = render(<DeleteAccountScreen />);
    fireEvent.press(getByTestId('delete-account-confirm-intent'));
    fireEvent.changeText(getByTestId('delete-confirm-input'), 'DELETE');

    await act(async () => {
      fireEvent.press(getByTestId('delete-account-final-confirm'));
    });

    await waitFor(() => {
      expect(getByText(/Não foi possível deletar/)).toBeTruthy();
    });

    expect(mockSignOut).not.toHaveBeenCalled();
  });
});
