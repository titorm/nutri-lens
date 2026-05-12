import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurCard } from '@/components/ui/BlurCard';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/supabase/auth-context';
import { signOut } from '@/lib/supabase/auth';

type Step = 'confirm-intent' | 'type-delete' | 'deleting';

export default function DeleteAccountScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const [step, setStep] = useState<Step>('confirm-intent');
  const [deleteInput, setDeleteInput] = useState('');
  const [error, setError] = useState('');

  async function handleFinalDelete() {
    if (deleteInput !== 'DELETE') {
      setError('Digite exatamente "DELETE" (em maiúsculas) para confirmar.');
      return;
    }

    if (!session) {
      setError('Sessão expirada. Faça login novamente.');
      return;
    }

    setStep('deleting');
    setError('');

    try {
      const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
      const res = await fetch(`${apiUrl}/api/v1/users/account`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!res.ok) {
        setStep('type-delete');
        setError('Não foi possível deletar sua conta. Tente novamente.');
        return;
      }
    } catch {
      setStep('type-delete');
      setError('Erro de conexão. Verifique sua internet e tente novamente.');
      return;
    }

    // signOut and navigation run unconditionally after successful deletion,
    // regardless of any signOut error (account is already gone server-side).
    try {
      await signOut();
    } catch {
      // best-effort: proceed to sign-in even if local session cleanup fails
    }
    router.replace('/(auth)/sign-in');
  }

  if (step === 'confirm-intent') {
    return (
      <View className="flex-1 bg-brand-dark">
        <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
        <SafeAreaView className="flex-1 p-6 justify-center gap-6">
          <Text className="text-white text-2xl font-bold text-center">
            Deletar conta
          </Text>

          <BlurCard>
            <Text className="text-red-400 font-semibold text-base mb-3">
              ⚠️ Esta ação é irreversível
            </Text>
            <Text className="text-white/75 text-sm leading-6">
              Todos os seus dados serão deletados permanentemente, incluindo:
            </Text>
            <View className="gap-1 mt-3">
              {[
                'Perfil e objetivos nutricionais',
                'Histórico de consumo alimentar',
                'Receitas criadas',
                'Importações de notas fiscais',
                'Conta de autenticação',
              ].map((item) => (
                <View key={item} className="flex-row items-center gap-2">
                  <Text className="text-red-400 text-sm">•</Text>
                  <Text className="text-white/70 text-sm">{item}</Text>
                </View>
              ))}
            </View>
          </BlurCard>

          <View className="gap-3">
            <Button
              testID="delete-account-confirm-intent"
              label="Continuar com a exclusão"
              variant="ghost"
              onPress={() => setStep('type-delete')}
            />
            <Button
              testID="delete-account-cancel"
              label="Cancelar"
              onPress={() => router.back()}
            />
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1 p-6 justify-center gap-6">
        <Text className="text-white text-2xl font-bold text-center">
          Confirmação final
        </Text>

        <BlurCard>
          <Text className="text-white/80 text-sm text-center leading-6">
            Para confirmar a exclusão permanente, digite{' '}
            <Text className="text-red-400 font-bold">DELETE</Text>{' '}
            no campo abaixo.
          </Text>
        </BlurCard>

        <TextInput
          testID="delete-confirm-input"
          className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-base text-center"
          placeholder="Digite DELETE para confirmar"
          placeholderTextColor="rgba(255,255,255,0.3)"
          value={deleteInput}
          onChangeText={(text) => {
            setDeleteInput(text);
            setError('');
          }}
          autoCapitalize="none"
          autoCorrect={false}
          editable={step === 'type-delete'}
        />

        {error ? (
          <Text className="text-red-400 text-sm text-center">{error}</Text>
        ) : null}

        <View className="gap-3">
          <Button
            testID="delete-account-final-confirm"
            label={step === 'deleting' ? 'Deletando...' : 'Sim, deletar tudo'}
            variant="ghost"
            onPress={handleFinalDelete}
            disabled={step === 'deleting' || deleteInput !== 'DELETE'}
          />
          <Button
            testID="delete-account-back"
            label="Voltar"
            onPress={() => {
              setStep('confirm-intent');
              setDeleteInput('');
              setError('');
            }}
            disabled={step === 'deleting'}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}
