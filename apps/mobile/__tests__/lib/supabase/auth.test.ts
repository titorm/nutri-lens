// jest.mock is hoisted — define factory inline
jest.mock('@/lib/supabase/client', () => {
  const mockSignUp = jest.fn();
  const mockSignInWithPassword = jest.fn();
  const mockSignInWithOAuth = jest.fn();
  const mockSignOut = jest.fn();
  const mockFrom = jest.fn();

  return {
    supabase: {
      auth: {
        signUp: mockSignUp,
        signInWithPassword: mockSignInWithPassword,
        signInWithOAuth: mockSignInWithOAuth,
        signOut: mockSignOut,
      },
      from: mockFrom,
    },
  };
});

jest.mock('expo-web-browser', () => ({
  openAuthSessionAsync: jest.fn(),
  maybeCompleteAuthSession: jest.fn(),
}));

import { supabase } from '@/lib/supabase/client';
import {
  signUpWithEmail,
  signInWithEmail,
  signInWithGoogle,
  signOut,
  checkUserProfileExists,
} from '@/lib/supabase/auth';

const mockAuth = supabase.auth as jest.Mocked<typeof supabase.auth>;
const mockFrom = supabase.from as jest.Mock;

describe('signUpWithEmail', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls supabase signUp with email and password', async () => {
    (mockAuth.signUp as jest.Mock).mockResolvedValue({
      data: { user: { id: 'uid-1' }, session: {} },
      error: null,
    });

    await signUpWithEmail('user@example.com', 'password123');

    expect(mockAuth.signUp).toHaveBeenCalledWith({ email: 'user@example.com', password: 'password123' });
  });

  it('returns user data on success', async () => {
    const fakeUser = { id: 'uid-1', email: 'user@example.com' };
    (mockAuth.signUp as jest.Mock).mockResolvedValue({
      data: { user: fakeUser, session: {} },
      error: null,
    });

    const result = await signUpWithEmail('user@example.com', 'password123');

    expect(result.user).toEqual(fakeUser);
    expect(result.error).toBeNull();
  });

  it('returns error when Supabase returns error', async () => {
    const supaError = { message: 'User already registered', status: 422 };
    (mockAuth.signUp as jest.Mock).mockResolvedValue({
      data: { user: null, session: null },
      error: supaError,
    });

    const result = await signUpWithEmail('existing@example.com', 'password123');

    expect(result.error).toEqual(supaError);
  });
});

describe('signInWithEmail', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls supabase signInWithPassword', async () => {
    (mockAuth.signInWithPassword as jest.Mock).mockResolvedValue({
      data: { user: { id: 'uid-1' }, session: {} },
      error: null,
    });

    await signInWithEmail('user@example.com', 'password123');

    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'password123',
    });
  });

  it('returns session on success', async () => {
    const fakeSession = { access_token: 'token-abc', user: { id: 'uid-1' } };
    (mockAuth.signInWithPassword as jest.Mock).mockResolvedValue({
      data: { user: { id: 'uid-1' }, session: fakeSession },
      error: null,
    });

    const result = await signInWithEmail('user@example.com', 'password123');

    expect(result.session).toEqual(fakeSession);
    expect(result.error).toBeNull();
  });

  it('returns error on invalid credentials', async () => {
    const supaError = { message: 'Invalid login credentials', status: 400 };
    (mockAuth.signInWithPassword as jest.Mock).mockResolvedValue({
      data: { user: null, session: null },
      error: supaError,
    });

    const result = await signInWithEmail('user@example.com', 'wrongpass');

    expect(result.error).toEqual(supaError);
  });
});

describe('signInWithGoogle', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls supabase signInWithOAuth with google provider', async () => {
    (mockAuth.signInWithOAuth as jest.Mock).mockResolvedValue({ error: null });

    await signInWithGoogle();

    expect(mockAuth.signInWithOAuth).toHaveBeenCalledWith(
      expect.objectContaining({ provider: 'google' })
    );
  });

  it('passes nutri-lens redirect URL', async () => {
    (mockAuth.signInWithOAuth as jest.Mock).mockResolvedValue({ error: null });

    await signInWithGoogle();

    const call = (mockAuth.signInWithOAuth as jest.Mock).mock.calls[0][0];
    expect(call.options?.redirectTo).toBe('nutri-lens://auth/callback');
  });
});

describe('signOut', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls supabase signOut', async () => {
    (mockAuth.signOut as jest.Mock).mockResolvedValue({ error: null });

    await signOut();

    expect(mockAuth.signOut).toHaveBeenCalled();
  });
});

describe('checkUserProfileExists', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns true when profile exists', async () => {
    const mockMaybeSingle = jest.fn().mockResolvedValue({ data: { id: 'uid-1' }, error: null });
    const mockEq = jest.fn().mockReturnValue({ maybeSingle: mockMaybeSingle });
    const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
    mockFrom.mockReturnValue({ select: mockSelect });

    const result = await checkUserProfileExists('uid-1');

    expect(result).toBe(true);
  });

  it('returns false when profile does not exist', async () => {
    const mockMaybeSingle = jest.fn().mockResolvedValue({ data: null, error: null });
    const mockEq = jest.fn().mockReturnValue({ maybeSingle: mockMaybeSingle });
    const mockSelect = jest.fn().mockReturnValue({ eq: mockEq });
    mockFrom.mockReturnValue({ select: mockSelect });

    const result = await checkUserProfileExists('uid-new');

    expect(result).toBe(false);
  });
});
