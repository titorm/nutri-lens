import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

const BIOMETRIC_ENABLED_KEY = 'biometric_enabled';

export async function isBiometricEnabled(): Promise<boolean> {
  const value = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
  return value === 'true';
}

export async function setBiometricEnabled(enabled: boolean): Promise<void> {
  await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, enabled ? 'true' : 'false');
}

export async function promptBiometric(): Promise<{ success: boolean }> {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Desbloqueie o nutri-lens',
    cancelLabel: 'Usar senha',
    fallbackLabel: 'Usar senha',
    disableDeviceFallback: false,
  });
  return { success: result.success };
}
