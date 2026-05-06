import { Button } from '@/components/ui/Button';
import { BlurCard } from '@/components/ui/BlurCard';
import { BlurView } from 'expo-blur';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SignInScreen() {
  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1">
        <View className="flex-1 p-6 justify-center gap-6">
          <Text className="text-white text-4xl font-bold tracking-tight text-center">
            nutri-lens
          </Text>

          <BlurCard>
            <Text className="text-white text-xl font-semibold text-center mb-6">
              Entrar
            </Text>
            <View className="gap-3">
              <Button label="Entrar com e-mail" variant="primary" />
              <Button label="Continuar com Google" variant="ghost" />
              <Button label="Continuar com Apple" variant="ghost" />
            </View>
          </BlurCard>
        </View>
      </SafeAreaView>
    </View>
  );
}
