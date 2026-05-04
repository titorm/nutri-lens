# Story 10.4: E2EE Client-Side Encryption

Status: ready-for-dev

## Story

As the system,
I want all patient data shared with nutritionists to be stored and transmitted as ciphertext,
So that the server never has decryption capability and patient privacy is guaranteed even in case of server breach.

## Acceptance Criteria

1. **Given** a patient grants consent to share data, **When** their consumption data is prepared for sharing, **Then** it is encrypted client-side using keys derived from the patient's credentials before transmission (NFR-S3)
2. **Given** the nutritionist requests patient data, **When** the server responds, **Then** it returns ciphertext only — decryption happens exclusively on the nutritionist's client device (NFR-S3)
3. **Given** the nutritionist's biometric authentication is not active, **When** they attempt to view patient data, **Then** the ciphertext cannot be decrypted and the data is inaccessible (NFR-S5)
4. **Given** the encryption key is derived client-side, **When** the patient registers, **Then** the raw key is never transmitted to the server — only the encrypted key envelope is stored (NFR-S4)

## Tasks / Subtasks

- [ ] Task 1: Key derivation and envelope storage (AC: 1, 4)
  - [ ] Key derivation: PBKDF2 with user password + userId salt → 256-bit AES-GCM key
  - [ ] On consent grant: generate `sharingKeyPair` (X25519 ECDH) on patient device
  - [ ] Encrypt `sharingKeyPair.privateKey` with derived AES key → `encryptedPrivateKeyEnvelope`
  - [ ] Store `{ publicKey, encryptedPrivateKeyEnvelope }` in `user_encryption_keys` table (server only stores encrypted envelope — never raw private key)
  - [ ] Store public key in `expo-secure-store` as V1 stub; full PBKDF2 derivation in V2

- [ ] Task 2: Data encryption for sharing (AC: 1, 2)
  - [ ] On sharing consent active: encrypt `consumption_logs` rows for a patient using `sharingKeyPair.publicKey` (ECIES or AES-GCM with ECDH shared secret)
  - [ ] Store ciphertext in `shared_consumption_ciphertext` table keyed by `(patient_id, nutritionist_id)`
  - [ ] Server endpoint `GET /nutritionist/patients/:id/data` returns ONLY ciphertext — never plaintext
  - [ ] Ciphertext includes: `iv` (nonce), `ciphertext`, `algorithm: 'AES-GCM'`, `keyVersion`

- [ ] Task 3: Client-side decryption (nutritionist) (AC: 2, 3)
  - [ ] Nutritionist app fetches ciphertext blob from server
  - [ ] Decrypt using ECDH shared secret derived from nutritionist's key pair + patient's public key
  - [ ] Decryption only possible after biometric auth triggers key access from `expo-secure-store`
  - [ ] Decrypted data lives in memory only — never written to device storage or transmitted

- [ ] Task 4: Biometric gate for decryption (AC: 3)
  - [ ] `useBiometricDecryption()` hook: calls `expo-local-authentication` before accessing decryption key
  - [ ] On biometric success: retrieve key from `expo-secure-store`, perform decryption, keep in React state
  - [ ] On biometric failure or timeout: clear state, show "Re-authenticate to view patient data"
  - [ ] Session timeout: clear decrypted data from memory after 15 minutes of inactivity

- [ ] Task 5: Database migrations (AC: 1, 2)
  - [ ] `user_encryption_keys(user_id uuid PK FK users, public_key text NOT NULL, encrypted_private_key_envelope text NOT NULL, algorithm text NOT NULL DEFAULT 'X25519', created_at timestamptz)`
  - [ ] `shared_consumption_ciphertext(id uuid PK, patient_id uuid FK users, nutritionist_id uuid FK users, ciphertext text NOT NULL, iv text NOT NULL, algorithm text NOT NULL, key_version int NOT NULL DEFAULT 1, encrypted_at timestamptz NOT NULL DEFAULT now())`

## Dev Notes

### Crypto Library

Use `expo-crypto` for `digest()` and `getRandomValues()`. For ECDH and AES-GCM, use the Web Crypto API available in React Native via `react-native-quick-crypto` (hardware-backed on both platforms):

```bash
pnpm add react-native-quick-crypto
```

### Key Derivation (V2 full implementation)

```typescript
// packages/shared/src/crypto/key-derivation.ts
export async function deriveUserKey(password: string, userId: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: encoder.encode(userId), iterations: 100_000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}
```

### AES-GCM Encryption

```typescript
export async function encryptData(data: string, key: CryptoKey): Promise<{ ciphertext: string; iv: string }> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(data);
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  return {
    ciphertext: Buffer.from(encrypted).toString('base64'),
    iv: Buffer.from(iv).toString('base64'),
  };
}
```

### V1 Stub Note

Story 1.9 created `key-store.ts` as a V2 stub. This story implements it fully. The `KeyStore.getEncryptionKey()` method must be updated to use PBKDF2 derivation — the V1 stub returned a placeholder.

### Server Contract

The server is intentionally dumb with respect to encryption:
- Stores and returns opaque ciphertext blobs
- Never attempts to decrypt
- Has no access to private keys or derivation inputs
- Validates only structure (non-null IV + ciphertext), not content

### Source Tree

- `packages/shared/src/crypto/key-derivation.ts` — NEW
- `packages/shared/src/crypto/aes-gcm.ts` — NEW
- `apps/mobile/src/lib/key-store.ts` — UPDATE (V1 stub → full PBKDF2 implementation)
- `apps/mobile/src/features/nutritionist/hooks/useBiometricDecryption.ts` — NEW
- `apps/api/src/nutritionist/patient-data.controller.ts` — NEW (returns ciphertext only)
- `supabase/migrations/XXX_user_encryption_keys.sql` — NEW
- `supabase/migrations/XXX_shared_consumption_ciphertext.sql` — NEW

### References

- [Source: epics.md#Epic10-Story10.4] NFR-S3, NFR-S4, NFR-S5
- [Source: stories/1-9-biometric-authentication.md] key-store.ts V1 stub, expo-local-authentication
- [Source: architecture.md#Security] E2EE, PBKDF2/Argon2, expo-secure-store

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
