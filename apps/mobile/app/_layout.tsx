import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import '../global.css';

// Auth guard stub — replaced in Story 1.6 with real Supabase session check
function useAuthGuard() {
  const segments = useSegments();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady || !segments) return;

    const isInAuthGroup = segments[0] === '(auth)';
    // Stub: always treat user as unauthenticated for now
    const isAuthenticated = false;

    if (!isAuthenticated && !isInAuthGroup) {
      router.replace('/(auth)/sign-in');
    } else if (isAuthenticated && isInAuthGroup) {
      router.replace('/(app)');
    }
  }, [segments, router, isReady]);
}

export default function RootLayout() {
  useAuthGuard();
  return <Stack screenOptions={{ headerShown: false }} />;
}
