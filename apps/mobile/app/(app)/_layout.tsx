import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import BiometricLockScreen from '@/components/BiometricLockScreen';
import { isBiometricEnabled } from '@/lib/auth/biometric';

const LOCK_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

export default function AppLayout() {
  const router = useRouter();
  const [locked, setLocked] = useState(false);
  // null = app was killed (cold-start), triggers lock regardless of elapsed time
  const lastActiveAt = useRef<number | null>(null);
  const appState = useRef<AppStateStatus>('active');
  const authInProgress = useRef(false);

  const checkAndLock = useCallback(async () => {
    if (authInProgress.current) return;
    try {
      const enabled = await isBiometricEnabled();
      if (!enabled) return;
      // Cold-start (lastActiveAt is null) or timeout exceeded → lock
      if (lastActiveAt.current === null || Date.now() - lastActiveAt.current >= LOCK_TIMEOUT_MS) {
        setLocked(true);
      }
    } catch {
      // SecureStore failure — fail open to avoid locking user out
    }
  }, []);

  // Auto-dismiss lock screen if biometric preference is disabled while locked
  useEffect(() => {
    if (!locked) return;
    let cancelled = false;
    isBiometricEnabled().then((enabled) => {
      if (!cancelled && !enabled) setLocked(false);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [locked]);

  useEffect(() => {
    // Check on mount to handle cold-start / app kill scenario
    checkAndLock();

    const subscription = AppState.addEventListener('change', async (nextState: AppStateStatus) => {
      if (appState.current === 'active' && nextState.match(/inactive|background/)) {
        lastActiveAt.current = Date.now();
      }
      if (nextState === 'active' && appState.current !== 'active') {
        await checkAndLock();
      }
      appState.current = nextState;
    });
    return () => subscription.remove();
  }, [checkAndLock]);

  function handleUnlock() {
    authInProgress.current = false;
    setLocked(false);
  }

  async function handleFallback() {
    authInProgress.current = true;
    setLocked(false);
    router.replace('/(auth)/sign-in');
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      {locked && (
        <BiometricLockScreen
          testID="biometric-lock-screen"
          onUnlock={handleUnlock}
          onFallback={handleFallback}
        />
      )}
    </>
  );
}
