import { Stack, useRouter, useSegments } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import '../global.css';
import { AuthProvider, useAuth } from '@/lib/supabase/auth-context';
import { supabase } from '@/lib/supabase/client';

type OnboardingStatus = 'loading' | 'no-profile' | 'onboarding' | 'complete' | 'unauthenticated';

async function fetchOnboardingStatus(userId: string): Promise<'no-profile' | 'onboarding' | 'complete'> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('id, onboarding_completed_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return 'no-profile';
  if (!data.onboarding_completed_at) return 'onboarding';
  return 'complete';
}

function AuthGuard() {
  const { session } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [status, setStatus] = useState<OnboardingStatus>('loading');

  const checkStatus = useCallback(async () => {
    if (!session?.user) {
      setStatus('unauthenticated');
      return;
    }
    try {
      const s = await fetchOnboardingStatus(session.user.id);
      setStatus(s);
    } catch {
      // Network/RLS error: preserve current status to avoid spurious redirects.
      setStatus((prev) => (prev === 'loading' ? 'unauthenticated' : prev));
    }
  }, [session]);

  // Re-check whenever session changes (login/logout).
  useEffect(() => {
    void checkStatus();
  }, [checkStatus]);

  // Re-check when navigating away from onboarding — profile may have just been created.
  const segs = segments as string[];
  const inOnboarding = segs[0] === '(app)' && segs[1] === 'onboarding';
  useEffect(() => {
    if ((status === 'no-profile' || status === 'onboarding') && !inOnboarding && session?.user) {
      void checkStatus();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inOnboarding]);

  useEffect(() => {
    if (status === 'loading') return;

    const inAuth = segs[0] === '(auth)';

    if (status === 'unauthenticated' && !inAuth) {
      router.replace('/(auth)/sign-in');
    } else if ((status === 'no-profile' || status === 'onboarding') && !inOnboarding) {
      router.replace('/(app)/onboarding');
    } else if (status === 'complete' && (inAuth || inOnboarding)) {
      router.replace('/(app)/');
    }
  }, [status, segments, router]);

  return null;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AuthGuard />
      <Stack screenOptions={{ headerShown: false }} />
    </AuthProvider>
  );
}
