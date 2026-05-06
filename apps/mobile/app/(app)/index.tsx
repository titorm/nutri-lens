import { BlurCard } from '@/components/ui/BlurCard';
import { BlurView } from 'expo-blur';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DashboardScreen() {
  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1">
        <View className="flex-1 p-6 justify-center gap-6">
          <Text className="text-white text-4xl font-bold tracking-tight text-center">
            nutri-lens
          </Text>
          <BlurCard>
            <Text className="text-white/80 text-base text-center">
              Dashboard — em breve
            </Text>
            <Text className="text-white/60 text-xs text-center mt-2">
              Story 1.10 irá completar esta tela
            </Text>
          </BlurCard>
        </View>
      </SafeAreaView>
    </View>
  );
}
