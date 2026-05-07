import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase/client';
import { checkUserProfileExists } from '@/lib/supabase/auth';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ access_token?: string; refresh_token?: string }>();

  useEffect(() => {
    async function handleCallback() {
      const { access_token, refresh_token } = params;

      if (access_token && refresh_token) {
        const { data, error } = await supabase.auth.setSession({
          access_token,
          refresh_token,
        });

        if (error || !data.session) {
          router.replace('/(auth)/sign-in');
          return;
        }

        const hasProfile = await checkUserProfileExists(data.session.user.id);
        router.replace(hasProfile ? '/(app)/' : '/(app)/onboarding');
      } else {
        router.replace('/(auth)/sign-in');
      }
    }

    void handleCallback();
  }, []);

  return (
    <View className="flex-1 bg-brand-dark items-center justify-center">
      <ActivityIndicator size="large" color="#ffffff" />
    </View>
  );
}
