import { BlurView } from 'expo-blur';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurCard } from '@/components/ui/BlurCard';
import { useAuth } from '@/lib/supabase/auth-context';
import type { MacroVisibility } from '@nutri-lens/shared';

type MacroKey = keyof MacroVisibility;

const MACRO_LABELS: Record<MacroKey, string> = {
  calories: 'Calorias',
  protein: 'Proteínas',
  carbs: 'Carboidratos',
  fat: 'Gorduras',
  sodium: 'Sódio',
  fiber: 'Fibras',
};

const MACRO_UNITS: Record<MacroKey, string> = {
  calories: 'kcal',
  protein: 'g',
  carbs: 'g',
  fat: 'g',
  sodium: 'mg',
  fiber: 'g',
};

const DEFAULT_VISIBILITY: MacroVisibility = {
  calories: true,
  protein: true,
  carbs: true,
  fat: true,
  sodium: false,
  fiber: false,
};

export default function DashboardScreen() {
  const { session } = useAuth();
  const [macroVisibility, setMacroVisibility] = useState<MacroVisibility>(DEFAULT_VISIBILITY);

  const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? '';

  useEffect(() => {
    async function loadProfile() {
      if (!session) return;
      try {
        const res = await fetch(`${apiUrl}/api/v1/users/profile`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (res.ok) {
          const data = await res.json() as { macroVisibility?: MacroVisibility };
          if (data.macroVisibility) {
            setMacroVisibility(data.macroVisibility);
          }
        }
      } catch {
        // non-blocking — use defaults
      }
    }
    void loadProfile();
  }, [session, apiUrl]);

  const enabledMacros = (Object.keys(macroVisibility) as MacroKey[]).filter(
    key => macroVisibility[key],
  );
  const isSimpleMode = enabledMacros.length === 1;

  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1 p-6" contentContainerStyle={{ gap: 16 }}>
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-white text-3xl font-bold">nutri-lens</Text>
            <Link href="/settings/macro-display" asChild>
              <TouchableOpacity testID="macro-settings-link">
                <Text className="text-white/50 text-sm">⚙ Macros</Text>
              </TouchableOpacity>
            </Link>
          </View>

          {isSimpleMode ? (
            <BlurCard>
              <View testID="simple-mode-display" className="items-center py-6 gap-3">
                <Text className="text-white/60 text-sm uppercase tracking-widest">
                  {MACRO_LABELS[enabledMacros[0]]}
                </Text>
                <Text className="text-white text-5xl font-bold">
                  0
                  <Text className="text-white/60 text-2xl"> / 0 {MACRO_UNITS[enabledMacros[0]]}</Text>
                </Text>
                <View className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
                  <View className="h-full w-0 rounded-full bg-brand-primary" />
                </View>
                <Text className="text-white/40 text-sm">0%</Text>
              </View>
            </BlurCard>
          ) : (
            <BlurCard>
              <Text className="text-white/60 text-xs uppercase tracking-widest mb-3">
                Progresso de hoje
              </Text>
              <View className="gap-4">
                {enabledMacros.map(key => (
                  <View key={key} testID={`macro-bar-${key}`} className="gap-1">
                    <View className="flex-row justify-between">
                      <Text className="text-white/80 text-sm">{MACRO_LABELS[key]}</Text>
                      <Text className="text-white/50 text-sm">
                        0 / 0 {MACRO_UNITS[key]}
                      </Text>
                    </View>
                    <View className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <View className="h-full w-0 rounded-full bg-brand-primary" />
                    </View>
                  </View>
                ))}
              </View>
            </BlurCard>
          )}

          <BlurCard>
            <Text className="text-white/50 text-xs text-center">
              Registro de consumo disponível na Story 3.1
            </Text>
          </BlurCard>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
