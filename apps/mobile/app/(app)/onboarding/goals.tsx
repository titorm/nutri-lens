import { BlurView } from 'expo-blur';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurCard } from '@/components/ui/BlurCard';
import { Button } from '@/components/ui/Button';
import { calculateGoals } from '@/lib/nutrition/calculate-goals';
import type { Objective } from '@nutri-lens/shared';
import { useAuth } from '@/lib/supabase/auth-context';

interface GoalsForm {
  dailyCalories: string;
  dailyProteinG: string;
  dailyCarbsG: string;
  dailyFatG: string;
  dailySodiumMg: string;
  dailyFiberG: string;
}

function isGoalsFormValid(form: GoalsForm): boolean {
  return (
    Number(form.dailyCalories) > 0 &&
    Number(form.dailyProteinG) > 0 &&
    Number(form.dailyCarbsG) > 0 &&
    Number(form.dailyFatG) > 0
  );
}

export { isGoalsFormValid };

export default function GoalsScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const params = useLocalSearchParams<{
    weightKg: string;
    heightCm: string;
    biologicalSex: 'M' | 'F';
    birthYear: string;
    objective: Objective;
  }>();

  const currentYear = new Date().getFullYear();
  const ageYears = currentYear - Number(params.birthYear);

  const suggested = calculateGoals({
    weightKg: Number(params.weightKg),
    heightCm: Number(params.heightCm),
    biologicalSex: params.biologicalSex,
    ageYears,
    objective: params.objective,
  });

  const [form, setForm] = useState<GoalsForm>({
    dailyCalories: String(suggested.dailyCalories),
    dailyProteinG: String(suggested.dailyProteinG),
    dailyCarbsG: String(suggested.dailyCarbsG),
    dailyFatG: String(suggested.dailyFatG),
    dailySodiumMg: '',
    dailyFiberG: '',
  });
  const [showOptional, setShowOptional] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    if (!isGoalsFormValid(form) || !session?.access_token) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
      const res = await fetch(`${apiUrl}/api/v1/users/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          weightKg: Number(params.weightKg),
          heightCm: Number(params.heightCm),
          biologicalSex: params.biologicalSex,
          birthYear: Number(params.birthYear),
          objective: params.objective,
          goals: {
            dailyCalories: Number(form.dailyCalories),
            dailyProteinG: Number(form.dailyProteinG),
            dailyCarbsG: Number(form.dailyCarbsG),
            dailyFatG: Number(form.dailyFatG),
            dailySodiumMg: form.dailySodiumMg ? Number(form.dailySodiumMg) : undefined,
            dailyFiberG: form.dailyFiberG ? Number(form.dailyFiberG) : undefined,
          },
        }),
      });

      if (!res.ok) {
        // 409 means profile already exists (e.g., user navigated back and re-submitted).
        // Treat as success — navigate forward.
        if (res.status !== 409) {
          const body = await res.json().catch(() => ({}));
          throw new Error((body as { message?: string }).message ?? 'Erro ao salvar perfil');
        }
      }

      router.push('/(app)/onboarding/entry-path');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro inesperado');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1">
        <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
          <Text className="text-white text-3xl font-bold tracking-tight text-center mb-2">
            Suas metas diárias
          </Text>
          <Text className="text-white/60 text-sm text-center mb-2">
            Calculadas para você. Ajuste se quiser.
          </Text>

          <BlurCard>
            {[
              { label: 'Calorias (kcal)', key: 'dailyCalories', testID: 'calories-input' },
              { label: 'Proteína (g)', key: 'dailyProteinG', testID: 'protein-input' },
              { label: 'Carboidratos (g)', key: 'dailyCarbsG', testID: 'carbs-input' },
              { label: 'Gordura (g)', key: 'dailyFatG', testID: 'fat-input' },
            ].map(({ label, key, testID }) => (
              <View key={key} className="mb-3">
                <Text className="text-white/80 font-medium mb-1">{label}</Text>
                <TextInput
                  testID={testID}
                  className="bg-white/10 rounded-xl px-4 py-3 text-white"
                  keyboardType="numeric"
                  value={form[key as keyof GoalsForm]}
                  onChangeText={(v) => setForm((f) => ({ ...f, [key]: v }))}
                />
              </View>
            ))}

            <Pressable
              testID="toggle-optional-macros"
              className="mt-2"
              onPress={() => setShowOptional((v) => !v)}
            >
              <Text className="text-brand-primary text-sm font-medium">
                {showOptional ? '− Ocultar macros opcionais' : '+ Adicionar macros opcionais'}
              </Text>
            </Pressable>

            {showOptional && (
              <View className="mt-3 gap-3">
                <View>
                  <Text className="text-white/80 font-medium mb-1">Sódio (mg) — opcional</Text>
                  <TextInput
                    testID="sodium-input"
                    className="bg-white/10 rounded-xl px-4 py-3 text-white"
                    keyboardType="numeric"
                    value={form.dailySodiumMg}
                    onChangeText={(v) => setForm((f) => ({ ...f, dailySodiumMg: v }))}
                  />
                </View>
                <View>
                  <Text className="text-white/80 font-medium mb-1">Fibra (g) — opcional</Text>
                  <TextInput
                    testID="fiber-input"
                    className="bg-white/10 rounded-xl px-4 py-3 text-white"
                    keyboardType="numeric"
                    value={form.dailyFiberG}
                    onChangeText={(v) => setForm((f) => ({ ...f, dailyFiberG: v }))}
                  />
                </View>
              </View>
            )}
          </BlurCard>

          {error && (
            <Text className="text-red-400 text-sm text-center">{error}</Text>
          )}

          <Button
            testID="goals-confirm-button"
            label={isSubmitting ? 'Salvando...' : 'Confirmar metas'}
            onPress={handleConfirm}
            disabled={!isGoalsFormValid(form) || isSubmitting}
          />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
