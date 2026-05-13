import * as SecureStore from 'expo-secure-store';

// V1 stub — wraps expo-secure-store for key envelope storage.
// V2 (Epic 10) will implement real PBKDF2/AES-GCM wrapping here.

export async function storeKeyEnvelope(userId: string, envelope: string): Promise<void> {
  await SecureStore.setItemAsync(`key_envelope_${userId}`, envelope);
}

export async function retrieveKeyEnvelope(userId: string): Promise<string | null> {
  return SecureStore.getItemAsync(`key_envelope_${userId}`);
}

// Fetch key envelope from server after login (V1: always returns null — stub for V2 E2EE)
export async function fetchAndStoreKeyEnvelope(userId: string, accessToken: string): Promise<void> {
  try {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? '';
    const res = await fetch(`${apiUrl}/api/v1/users/key-envelope`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    });
    if (!res.ok) return;
    const { envelope } = (await res.json()) as { envelope: string | null };
    if (envelope) {
      await storeKeyEnvelope(userId, envelope);
    }
  } catch {
    // Network failure — non-blocking in V1, V2 must enforce
  }
}
