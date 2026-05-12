import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View, Text, StyleSheet, Modal, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurCard } from '@/components/ui/BlurCard';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/supabase/auth-context';

const CONSENT_VERSION = 'v1.0-2026';

export default function ConsentScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showNoConsentModal, setShowNoConsentModal] = useState(false);
  const [error, setError] = useState('');

  async function handleConsent() {
    if (!session) {
      setError('Sessão expirada. Faça login novamente.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
      const res = await fetch(`${apiUrl}/api/v1/users/consent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ consentVersion: CONSENT_VERSION }),
      });

      if (!res.ok) {
        setError('Não foi possível registrar seu consentimento. Tente novamente.');
        return;
      }

      router.push('/(app)/onboarding/profile');
    } catch {
      setError('Erro de conexão. Verifique sua internet e tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  function handleNoConsent() {
    setShowNoConsentModal(true);
  }

  async function recordRefusal() {
    if (!session) return;
    const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
    await fetch(`${apiUrl}/api/v1/users/consent/refusal`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.access_token}` },
    }).catch(() => {
      // Best-effort — refusal timestamp is non-blocking
    });
  }

  async function handleExitApp() {
    setShowNoConsentModal(false);
    await recordRefusal();
    router.replace('/(auth)/sign-in');
  }

  async function handleLimitedMode() {
    setShowNoConsentModal(false);
    await recordRefusal();
    router.replace('/(app)/limited-mode');
  }

  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, padding: 24, gap: 20 }}
          showsVerticalScrollIndicator={false}
        >
          <Text className="text-white text-3xl font-bold tracking-tight text-center mt-4">
            Seus dados, sua privacidade
          </Text>

          <BlurCard>
            <Text className="text-white font-semibold text-base mb-3">
              O que coletamos
            </Text>
            <View className="gap-2">
              {[
                'Peso e altura (para calcular seus objetivos nutricionais)',
                'Sexo biológico e ano de nascimento (para cálculos metabólicos)',
                'Histórico de consumo alimentar (para análise de macros)',
              ].map((item) => (
                <View key={item} className="flex-row items-start gap-2">
                  <Text className="text-brand-primary text-base">•</Text>
                  <Text className="text-white/80 text-sm flex-1">{item}</Text>
                </View>
              ))}
            </View>
          </BlurCard>

          <BlurCard>
            <Text className="text-white font-semibold text-base mb-3">
              Por que coletamos
            </Text>
            <Text className="text-white/80 text-sm">
              Esses dados são usados exclusivamente para personalizar seus objetivos nutricionais
              e acompanhar seu progresso. Nunca compartilhamos suas informações com terceiros
              sem seu consentimento explícito.
            </Text>
          </BlurCard>

          <BlurCard>
            <Text className="text-white font-semibold text-base mb-3">
              Seus direitos (LGPD — Art. 18)
            </Text>
            <View className="gap-2">
              {[
                'Acesso: ver todos os dados que temos sobre você',
                'Correção: corrigir dados incompletos ou incorretos',
                'Exclusão: deletar sua conta e todos os dados a qualquer momento',
                'Portabilidade: exportar seus dados em formato aberto',
                'Revogação: retirar este consentimento quando quiser',
              ].map((right) => (
                <View key={right} className="flex-row items-start gap-2">
                  <Text className="text-green-400 text-base">✓</Text>
                  <Text className="text-white/80 text-sm flex-1">{right}</Text>
                </View>
              ))}
            </View>
          </BlurCard>

          <Pressable
            testID="privacy-policy-link"
            onPress={() => router.push('/privacy-policy')}
            className="py-2"
          >
            <Text className="text-brand-primary text-center text-sm underline">
              Ler política de privacidade completa
            </Text>
          </Pressable>

          {error ? (
            <Text className="text-red-400 text-sm text-center">{error}</Text>
          ) : null}

          <View className="gap-3 pb-6">
            <Button
              testID="consent-agree-button"
              label={loading ? 'Registrando...' : 'Concordo e quero continuar'}
              onPress={handleConsent}
              disabled={loading}
            />
            <Button
              testID="consent-decline-button"
              label="Não, não consinto"
              variant="ghost"
              onPress={handleNoConsent}
              disabled={loading}
            />
          </View>
        </ScrollView>
      </SafeAreaView>

      <Modal
        visible={showNoConsentModal}
        transparent
        animationType="fade"
        testID="no-consent-modal"
      >
        <View className="flex-1 bg-black/60 justify-end">
          <View className="bg-brand-dark border border-white/20 rounded-t-3xl p-6 gap-4">
            <Text className="text-white text-xl font-bold text-center">
              Sem coleta de dados
            </Text>
            <Text className="text-white/70 text-sm text-center">
              Sem consentimento, não podemos armazenar seus dados de saúde. Você pode
              usar o modo limitado (apenas biblioteca de produtos) ou sair do app.
            </Text>
            <Button
              testID="limited-mode-button"
              label="Usar modo limitado"
              onPress={handleLimitedMode}
            />
            <Button
              testID="exit-app-button"
              label="Cancelar e voltar ao início"
              variant="ghost"
              onPress={handleExitApp}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
