import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import { BlurCard } from '@/components/ui/BlurCard';
import { Button } from '@/components/ui/Button';
import { isBiometricEnabled, setBiometricEnabled } from '@/lib/auth/biometric';
import { supabase } from '@/lib/supabase/client';

type HardwareState = 'loading' | 'unavailable' | 'available';

export default function BiometricSetupScreen() {
  const router = useRouter();
  const [hardwareState, setHardwareState] = useState<HardwareState>('loading');
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    async function checkCapability() {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !isEnrolled) {
        setHardwareState('unavailable');
        return;
      }
      setHardwareState('available');
      const currentEnabled = await isBiometricEnabled();
      setEnabled(currentEnabled);
    }
    checkCapability();
  }, []);

  async function syncBiometricPreference(value: boolean) {
    await setBiometricEnabled(value);
    // Best-effort server sync — local preference is source of truth
    await supabase.from('user_profiles').update({ biometric_enabled: value }).eq('id', (await supabase.auth.getUser()).data.user?.id ?? '');
  }

  async function handleEnable() {
    await syncBiometricPreference(true);
    router.back();
  }

  async function handleDisable() {
    await syncBiometricPreference(false);
    router.back();
  }

  function handleSkip() {
    router.back();
  }

  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1">
        <View className="flex-1 p-6 justify-center gap-6">
          <Text className="text-white text-3xl font-bold text-center">Autenticação Biométrica</Text>

          <BlurCard>
            {hardwareState === 'loading' && (
              <Text className="text-white/60 text-center">Verificando suporte...</Text>
            )}

            {hardwareState === 'unavailable' && (
              <Text testID="biometric-unavailable-msg" className="text-white/70 text-center text-sm">
                Face ID / Touch ID não está disponível neste dispositivo. Configure biometria nas configurações do sistema.
              </Text>
            )}

            {hardwareState === 'available' && !enabled && (
              <View className="gap-3">
                <Text className="text-white text-base text-center mb-2">
                  Ative o Face ID ou Touch ID para desbloquear o app sem precisar digitar sua senha.
                </Text>
                <Button testID="biometric-enable-btn" label="Ativar Face ID / Touch ID" variant="primary" onPress={handleEnable} />
                <Button testID="biometric-skip-btn" label="Agora não" variant="ghost" onPress={handleSkip} />
              </View>
            )}

            {hardwareState === 'available' && enabled && (
              <View className="gap-3">
                <Text className="text-white text-base text-center mb-2">
                  Face ID / Touch ID está ativo. Você precisará de biometria para desbloquear o app.
                </Text>
                <Button testID="biometric-disable-btn" label="Desativar biometria" variant="ghost" onPress={handleDisable} />
              </View>
            )}
          </BlurCard>
        </View>
      </SafeAreaView>
    </View>
  );
}
