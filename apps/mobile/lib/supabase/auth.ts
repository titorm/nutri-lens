import * as WebBrowser from 'expo-web-browser';
import { supabase } from './client';
import type { AuthError, Session, User } from '@supabase/supabase-js';

WebBrowser.maybeCompleteAuthSession();

interface AuthResult {
  user: User | null;
  session: Session | null;
  error: AuthError | null;
}

export async function signUpWithEmail(email: string, password: string): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signUp({ email, password });
  return { user: data.user, session: data.session, error };
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { user: data.user, session: data.session, error };
}

export async function signInWithGoogle(): Promise<{ error: AuthError | null }> {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: 'nutri-lens://auth/callback',
        skipBrowserRedirect: true,
      },
    });

    if (error) return { error };

    const result = await WebBrowser.openAuthSessionAsync(data.url, 'nutri-lens://auth/callback');

    if (result.type === 'success') {
      const url = new URL(result.url.replace('#', '?'));
      const access_token = url.searchParams.get('access_token');
      const refresh_token = url.searchParams.get('refresh_token');

      if (access_token && refresh_token) {
        await supabase.auth.setSession({ access_token, refresh_token });
      }
    }

    return { error: null };
  } catch (err: unknown) {
    return { error: err as AuthError };
  }
}

export async function signOut(): Promise<{ error: AuthError | null }> {
  const { error } = await supabase.auth.signOut();
  return { error };
}

export async function checkUserProfileExists(userId: string): Promise<boolean> {
  const { data } = await supabase
    .from('user_profiles')
    .select('id')
    .eq('id', userId)
    .maybeSingle();
  return data !== null;
}
