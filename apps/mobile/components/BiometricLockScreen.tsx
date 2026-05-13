import { useState, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, BackHandler } from 'react-native';
import { BlurView } from 'expo-blur';
import { promptBiometric } from '@/lib/auth/biometric';

const MAX_FAILURES = 3;

type Props = {
  onUnlock: () => void;
  onFallback: () => void;
  testID?: string;
};

export default function BiometricLockScreen({ onUnlock, onFallback, testID }: Props) {
  const [failureCount, setFailureCount] = useState(0);
  const [pending, setPending] = useState(false);

  // Intercept Android hardware back button — lock screen must not be bypassed
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

  async function handleUnlock() {
    if (pending) return;
    setPending(true);
    const result = await promptBiometric();
    setPending(false);
    if (result.success) {
      onUnlock();
    } else {
      setFailureCount((prev) => prev + 1);
    }
  }

  return (
    <View testID={testID} style={StyleSheet.absoluteFill} className="items-center justify-center">
      <BlurView intensity={100} tint="dark" style={StyleSheet.absoluteFill} />
      <View className="items-center gap-6 px-8">
        <Text className="text-white text-4xl font-bold">nutri-lens</Text>
        <Text className="text-white/70 text-base text-center">Desbloqueie com biometria para continuar</Text>

        <Pressable
          testID="biometric-unlock-btn"
          onPress={handleUnlock}
          disabled={pending}
          className="bg-brand-primary rounded-xl px-6 py-3 items-center justify-center active:opacity-80"
        >
          <Text className="text-white font-semibold text-base">Desbloquear</Text>
        </Pressable>

        {failureCount >= MAX_FAILURES && (
          <Pressable
            testID="password-fallback-btn"
            onPress={onFallback}
            className="bg-white/10 border border-white/20 rounded-xl px-6 py-3 items-center justify-center active:opacity-70"
          >
            <Text className="text-white/80 font-medium text-base">Usar senha</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
