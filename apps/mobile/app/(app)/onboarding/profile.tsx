import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurCard } from '@/components/ui/BlurCard';
import { Button } from '@/components/ui/Button';
import { OBJECTIVE_LABELS, OBJECTIVES } from '@nutri-lens/shared';
import type { Objective } from '@nutri-lens/shared';

interface ProfileForm {
  weightKg: string;
  heightCm: string;
  biologicalSex: 'M' | 'F' | null;
  birthYear: string;
  objective: Objective | null;
}

function isFormValid(form: ProfileForm): boolean {
  return (
    Number(form.weightKg) > 0 &&
    Number(form.heightCm) > 0 &&
    form.biologicalSex !== null &&
    form.birthYear.length === 4 &&
    Number(form.birthYear) > 1900 &&
    form.objective !== null
  );
}

export { isFormValid };

export default function ProfileScreen() {
  const router = useRouter();
  const [form, setForm] = useState<ProfileForm>({
    weightKg: '',
    heightCm: '',
    biologicalSex: null,
    birthYear: '',
    objective: null,
  });

  function handleContinue() {
    if (!isFormValid(form)) return;
    router.push({
      pathname: '/(app)/onboarding/goals',
      params: {
        weightKg: form.weightKg,
        heightCm: form.heightCm,
        biologicalSex: form.biologicalSex!,
        birthYear: form.birthYear,
        objective: form.objective!,
      },
    });
  }

  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1">
        <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
          <Text className="text-white text-3xl font-bold tracking-tight text-center mb-2">
            Seu perfil
          </Text>

          <BlurCard>
            <Text className="text-white/80 font-medium mb-2">Peso (kg)</Text>
            <TextInput
              testID="weight-input"
              className="bg-white/10 rounded-xl px-4 py-3 text-white"
              placeholder="Ex: 75"
              placeholderTextColor="rgba(255,255,255,0.4)"
              keyboardType="numeric"
              value={form.weightKg}
              onChangeText={(v) => setForm((f) => ({ ...f, weightKg: v }))}
            />

            <Text className="text-white/80 font-medium mt-4 mb-2">Altura (cm)</Text>
            <TextInput
              testID="height-input"
              className="bg-white/10 rounded-xl px-4 py-3 text-white"
              placeholder="Ex: 175"
              placeholderTextColor="rgba(255,255,255,0.4)"
              keyboardType="numeric"
              value={form.heightCm}
              onChangeText={(v) => setForm((f) => ({ ...f, heightCm: v }))}
            />

            <Text className="text-white/80 font-medium mt-4 mb-2">Sexo biológico</Text>
            <View className="flex-row gap-3">
              {(['M', 'F'] as const).map((sex) => (
                <Pressable
                  key={sex}
                  testID={`sex-${sex}`}
                  className={`flex-1 rounded-xl px-4 py-3 items-center border ${
                    form.biologicalSex === sex
                      ? 'bg-brand-primary border-brand-primary'
                      : 'bg-white/10 border-white/20'
                  }`}
                  onPress={() => setForm((f) => ({ ...f, biologicalSex: sex }))}
                >
                  <Text className="text-white font-medium">
                    {sex === 'M' ? 'Masculino' : 'Feminino'}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text className="text-white/80 font-medium mt-4 mb-2">Ano de nascimento</Text>
            <TextInput
              testID="birth-year-input"
              className="bg-white/10 rounded-xl px-4 py-3 text-white"
              placeholder="Ex: 1995"
              placeholderTextColor="rgba(255,255,255,0.4)"
              keyboardType="numeric"
              maxLength={4}
              value={form.birthYear}
              onChangeText={(v) => setForm((f) => ({ ...f, birthYear: v }))}
            />
          </BlurCard>

          <BlurCard>
            <Text className="text-white/80 font-medium mb-3">Objetivo</Text>
            {OBJECTIVES.map((obj) => (
              <Pressable
                key={obj}
                testID={`objective-${obj}`}
                className={`rounded-xl px-4 py-3 mb-2 border ${
                  form.objective === obj
                    ? 'bg-brand-primary border-brand-primary'
                    : 'bg-white/10 border-white/20'
                }`}
                onPress={() => setForm((f) => ({ ...f, objective: obj }))}
              >
                <Text className="text-white font-medium">{OBJECTIVE_LABELS[obj]}</Text>
              </Pressable>
            ))}
          </BlurCard>

          <Button
            testID="profile-continue-button"
            label="Continuar"
            onPress={handleContinue}
            disabled={!isFormValid(form)}
          />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
