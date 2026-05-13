import { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { Link, useRouter } from 'expo-router';
import { BlurCard } from '@/components/ui/BlurCard';
import { Button } from '@/components/ui/Button';
import { signInWithEmail, signInWithGoogle, checkUserProfileExists } from '@/lib/supabase/auth';
import { authSignInSchema } from '@/lib/supabase/auth-schemas';
import { fetchAndStoreKeyEnvelope } from '@/lib/crypto/key-store';

export default function SignInScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  function validate(): boolean {
    const result = authSignInSchema.safeParse({ email, password });
    setEmailError('');
    setPasswordError('');
    setAuthError('');

    if (!result.success) {
      for (const issue of result.error.issues) {
        if (issue.path[0] === 'email') setEmailError(issue.message);
        if (issue.path[0] === 'password') setPasswordError(issue.message);
      }
      return false;
    }
    return true;
  }

  async function handleSignIn() {
    if (!validate()) return;

    setLoading(true);
    try {
      const { session, error } = await signInWithEmail(email, password);
      if (error) {
        queueMicrotask(() => setAuthError('Invalid email or password'));
        return;
      }
      if (session) {
        // AC4: fetch key envelope from server on new device login (V1 stub — returns null)
        await fetchAndStoreKeyEnvelope(session.user.id, session.access_token);
        const hasProfile = await checkUserProfileExists(session.user.id);
        router.replace(hasProfile ? '/(app)/' : '/(app)/onboarding');
      }
    } catch (err) {
      queueMicrotask(() => setAuthError('Network error. Check your connection.'));
    } finally {
      queueMicrotask(() => setLoading(false));
    }
  }

  async function handleGoogleSignIn() {
    setLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        queueMicrotask(() => setAuthError('Google sign-in failed. Try again.'));
      }
    } finally {
      queueMicrotask(() => setLoading(false));
    }
  }

  return (
    <View className="flex-1 bg-brand-dark">
      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFill} />
      <SafeAreaView className="flex-1">
        <View className="flex-1 p-6 justify-center gap-6">
          <Text className="text-white text-4xl font-bold tracking-tight text-center">
            nutri-lens
          </Text>

          <BlurCard>
            <Text className="text-white text-xl font-semibold text-center mb-6">Entrar</Text>

            <View className="gap-3">
              <View>
                <TextInput
                  testID="email-input"
                  className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white"
                  placeholder="Email"
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                />
                {emailError ? (
                  <Text className="text-red-400 text-sm mt-1">{emailError}</Text>
                ) : null}
              </View>

              <View>
                <TextInput
                  testID="password-input"
                  className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white"
                  placeholder="Senha"
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoComplete="password"
                />
                {passwordError ? (
                  <Text className="text-red-400 text-sm mt-1">{passwordError}</Text>
                ) : null}
              </View>

              {authError ? (
                <Text className="text-red-400 text-sm text-center">{authError}</Text>
              ) : null}

              <Button
                testID="submit-btn"
                label="Entrar"
                variant="primary"
                onPress={handleSignIn}
                disabled={loading}
              />
              <Button
                testID="google-signin-btn"
                label="Continuar com Google"
                variant="ghost"
                onPress={handleGoogleSignIn}
                disabled={loading}
              />

              <View className="items-center mt-2">
                <Link href="/(auth)/sign-up">
                  <Text className="text-white/60 text-sm">
                    Não tem conta?{' '}
                    <Text className="text-brand-primary font-semibold">Criar conta</Text>
                  </Text>
                </Link>
              </View>
            </View>
          </BlurCard>
        </View>
      </SafeAreaView>
    </View>
  );
}
