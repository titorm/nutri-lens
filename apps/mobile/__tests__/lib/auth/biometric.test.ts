import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

jest.mock('expo-local-authentication');
jest.mock('expo-secure-store');

const mockLocalAuth = LocalAuthentication as jest.Mocked<typeof LocalAuthentication>;
const mockSecureStore = SecureStore as jest.Mocked<typeof SecureStore>;

import { isBiometricEnabled, setBiometricEnabled, promptBiometric } from '@/lib/auth/biometric';

describe('biometric utils', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('isBiometricEnabled', () => {
    it('returns false when key is null', async () => {
      mockSecureStore.getItemAsync.mockResolvedValue(null);
      expect(await isBiometricEnabled()).toBe(false);
    });

    it('returns false when key is "false"', async () => {
      mockSecureStore.getItemAsync.mockResolvedValue('false');
      expect(await isBiometricEnabled()).toBe(false);
    });

    it('returns true when key is "true"', async () => {
      mockSecureStore.getItemAsync.mockResolvedValue('true');
      expect(await isBiometricEnabled()).toBe(true);
    });
  });

  describe('setBiometricEnabled', () => {
    it('stores "true" in secure store', async () => {
      mockSecureStore.setItemAsync.mockResolvedValue(undefined);
      await setBiometricEnabled(true);
      expect(mockSecureStore.setItemAsync).toHaveBeenCalledWith('biometric_enabled', 'true');
    });

    it('stores "false" in secure store', async () => {
      mockSecureStore.setItemAsync.mockResolvedValue(undefined);
      await setBiometricEnabled(false);
      expect(mockSecureStore.setItemAsync).toHaveBeenCalledWith('biometric_enabled', 'false');
    });
  });

  describe('promptBiometric', () => {
    it('returns success true when authentication succeeds', async () => {
      mockLocalAuth.authenticateAsync.mockResolvedValue({ success: true });
      const result = await promptBiometric();
      expect(result.success).toBe(true);
      expect(mockLocalAuth.authenticateAsync).toHaveBeenCalledWith(
        expect.objectContaining({ promptMessage: expect.any(String) }),
      );
    });

    it('returns success false when authentication fails', async () => {
      mockLocalAuth.authenticateAsync.mockResolvedValue({ success: false, error: 'user_cancel' });
      const result = await promptBiometric();
      expect(result.success).toBe(false);
    });
  });
});
