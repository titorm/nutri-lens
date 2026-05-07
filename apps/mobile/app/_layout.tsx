import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { useSegments, useRouter, Stack } from 'expo-router';
import '../global.css';
import { AuthProvider, useAuth } from '@/lib/supabase/auth-context';
import { checkUserProfileExists } from '@/lib/supabase/auth';

function AuthGuard() {
  const { session } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [profileChecked, setProfileChecked] = useState(false);
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);

  useEffect(() => {
    async function checkProfile() {
      if (session?.user) {
        const exists = await checkUserProfileExists(session.user.id);
        queueMicrotask(() => {
          setHasProfile(exists);
          setProfileChecked(true);
        });
      } else {
        queueMicrotask(() => {
          setHasProfile(false);
          setProfileChecked(true);
        });
      }
    }
    void checkProfile();
  }, [session]);

  useEffect(() => {
    if (!profileChecked) return;

    const isInAuthGroup = segments[0] === '(auth)';
    const isAuthenticated = session !== null;

    if (!isAuthenticated && !isInAuthGroup) {
      router.replace('/(auth)/sign-in');
    } else if (isAuthenticated) {
      if (hasProfile === false && segments[0] !== '(app)' && segments[1] !== 'onboarding') {
        router.replace('/(app)/onboarding');
      } else if (hasProfile === true && isInAuthGroup) {
        router.replace('/(app)/');
      }
    }
  }, [session, segments, router, profileChecked, hasProfile]);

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
