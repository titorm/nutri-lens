import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurCard } from '@/components/ui/BlurCard';
import { Button } from '@/components/ui/Button';

export default function LimitedModeScreen() {
  const router = useRouter();

  function handleGrantConsent() {
    router.push('/(app)/onboarding/consent');
  }

  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1 p-6 justify-center gap-6">
        <Text className="text-white text-3xl font-bold tracking-tight text-center">
          Modo limitado
        </Text>

        <BlurCard>
          <Text className="text-white font-semibold text-base mb-3">
            O que você pode fazer
          </Text>
          <View className="gap-2">
            {[
              { label: 'Navegar pela biblioteca de produtos', allowed: true },
              { label: 'Registrar refeições e consumo', allowed: false },
              { label: 'Acompanhar objetivos nutricionais', allowed: false },
              { label: 'Visualizar análises de macros', allowed: false },
            ].map(({ label, allowed }) => (
              <View key={label} className="flex-row items-center gap-2">
                <Text className={allowed ? 'text-green-400' : 'text-white/30'}>
                  {allowed ? '✓' : '✕'}
                </Text>
                <Text className={`text-sm ${allowed ? 'text-white/80' : 'text-white/30'}`}>
                  {label}
                </Text>
              </View>
            ))}
          </View>
        </BlurCard>

        <BlurCard>
          <Text className="text-white/70 text-sm text-center">
            Para registrar refeições, precisamos do seu consentimento para armazenar
            seus dados de saúde com segurança, conforme a LGPD.
          </Text>
        </BlurCard>

        <View className="gap-3">
          <Button
            testID="limited-mode-grant-consent"
            label="Habilitar rastreamento"
            onPress={handleGrantConsent}
          />
          <Button
            testID="limited-mode-maybe-later"
            label="Talvez mais tarde"
            variant="ghost"
            onPress={() => {}}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}
