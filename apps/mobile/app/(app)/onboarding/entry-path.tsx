import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurCard } from '@/components/ui/BlurCard';
import { Button } from '@/components/ui/Button';

export default function EntryPathScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1 p-6 justify-center gap-6">
        <Text className="text-white text-3xl font-bold tracking-tight text-center">
          Como quer começar?
        </Text>
        <Text className="text-white/60 text-sm text-center">
          Você pode mudar isso a qualquer momento.
        </Text>

        <BlurCard>
          <View className="gap-4">
            <Button
              testID="nfce-entry-button"
              label="Tenho uma nota fiscal (NFC-e)"
              onPress={() => router.replace('/(app)/scan/nfce')}
            />
            <Button
              testID="direct-log-entry-button"
              label="Quero registrar diretamente"
              variant="ghost"
              onPress={() => router.replace('/(app)/')}
            />
          </View>
        </BlurCard>

        <BlurCard>
          <View className="gap-2">
            <Text className="text-white/70 text-sm text-center">
              Quer usar Face ID ou Touch ID para desbloquear o app?
            </Text>
            <Button
              testID="biometric-setup-onboarding-btn"
              label="Configurar biometria"
              variant="ghost"
              onPress={() => router.push('/(app)/settings/biometric-setup')}
            />
          </View>
        </BlurCard>
      </SafeAreaView>
    </View>
  );
}
