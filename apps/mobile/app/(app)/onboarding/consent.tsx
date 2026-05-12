import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurCard } from '@/components/ui/BlurCard';
import { Button } from '@/components/ui/Button';

// Stub: Full implementation in Story 1.8 (LGPD consent)
export default function ConsentScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1 p-6 justify-center gap-6">
        <Text className="text-white text-3xl font-bold tracking-tight text-center">
          Seus dados, sua privacidade
        </Text>
        <BlurCard>
          <Text className="text-white/80 text-base text-center mb-4">
            O Nutri Lens coleta dados de saúde para personalizar seus objetivos nutricionais.
          </Text>
          <Text className="text-white/60 text-sm text-center">
            Suas informações são protegidas e nunca compartilhadas sem seu consentimento.
          </Text>
          <Text className="text-white/40 text-xs text-center mt-3">
            Detalhes completos disponíveis na política de privacidade (LGPD — Story 1.8).
          </Text>
        </BlurCard>
        <Button
          testID="consent-continue-button"
          label="Entendido, continuar"
          onPress={() => router.push('/(app)/onboarding/profile')}
        />
      </SafeAreaView>
    </View>
  );
}
