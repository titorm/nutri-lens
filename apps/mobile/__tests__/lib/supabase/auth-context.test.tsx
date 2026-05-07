jest.mock('@/lib/supabase/client', () => {
  const mockGetSession = jest.fn();
  const mockOnAuthStateChange = jest.fn();

  return {
    supabase: {
      auth: {
        getSession: mockGetSession,
        onAuthStateChange: mockOnAuthStateChange,
      },
    },
  };
});

import React from 'react';
import { render, act } from '@testing-library/react-native';
import { Text } from 'react-native';
import { AuthProvider, useAuth } from '@/lib/supabase/auth-context';
import { supabase } from '@/lib/supabase/client';

const mockAuth = supabase.auth as jest.Mocked<typeof supabase.auth>;

function TestConsumer() {
  const { user, session } = useAuth();
  return (
    <>
      <Text testID="user">{user ? user.id : 'no-user'}</Text>
      <Text testID="session">{session ? 'has-session' : 'no-session'}</Text>
    </>
  );
}

describe('AuthProvider', () => {
  const mockUnsubscribe = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (mockAuth.onAuthStateChange as jest.Mock).mockReturnValue({
      data: { subscription: { unsubscribe: mockUnsubscribe } },
    });
  });

  it('provides null user and session by default', async () => {
    (mockAuth.getSession as jest.Mock).mockResolvedValue({ data: { session: null } });

    const { getByTestId } = render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    await act(async () => {
      // flush getSession promise
    });

    expect(getByTestId('user').props.children).toBe('no-user');
    expect(getByTestId('session').props.children).toBe('no-session');
  });

  it('provides user and session when session exists', async () => {
    const fakeSession = {
      user: { id: 'uid-1', email: 'user@example.com' },
      access_token: 'token-abc',
    };
    (mockAuth.getSession as jest.Mock).mockResolvedValue({ data: { session: fakeSession } });

    const { getByTestId } = render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    await act(async () => {});

    expect(getByTestId('user').props.children).toBe('uid-1');
    expect(getByTestId('session').props.children).toBe('has-session');
  });

  it('unsubscribes from auth state changes on unmount', async () => {
    (mockAuth.getSession as jest.Mock).mockResolvedValue({ data: { session: null } });

    const { unmount } = render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    await act(async () => {});

    unmount();

    expect(mockUnsubscribe).toHaveBeenCalled();
  });
});

describe('useAuth outside provider', () => {
  it('throws when used outside AuthProvider', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    function BadConsumer() {
      useAuth();
      return null;
    }

    expect(() => render(<BadConsumer />)).toThrow('useAuth must be used within an AuthProvider');
    consoleSpy.mockRestore();
  });
});
