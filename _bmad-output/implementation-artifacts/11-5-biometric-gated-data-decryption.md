# Story 11.5: Biometric-Gated Data Decryption

Status: ready-for-dev

## Story

As a nutritionist,
I want to access patient data exclusively after biometric authentication,
So that patient data remains inaccessible even if my session is left open.

## Acceptance Criteria

1. **Given** the nutritionist's session is active but biometric has not been authenticated in the current view session, **When** they attempt to open a patient's consumption detail, **Then** the ciphertext is not decrypted and a biometric prompt appears (NFR-S5)
2. **Given** the biometric authentication succeeds, **When** the nutritionist views patient data, **Then** decryption occurs client-side only and decrypted data is never transmitted to the server
3. **Given** the nutritionist has been idle for 15 minutes, **When** they return to a patient detail view, **Then** decrypted data is cleared from state and biometric re-authentication is required
4. **Given** biometric is not available on the device, **When** the nutritionist accesses patient data, **Then** they are prompted for their account password instead (fallback)

## Tasks / Subtasks

- [ ] Task 1: Biometric auth flow for web (AC: 1, 4)
  - [ ] The web dashboard uses WebAuthn (`navigator.credentials.get`) for biometric prompt in browser
  - [ ] Register `PasskeyService` on first nutritionist login: `navigator.credentials.create()` with `authenticatorAttachment: 'platform'`
  - [ ] On patient data access: `navigator.credentials.get()` challenge → success unlocks decryption key from session storage
  - [ ] Fallback: password re-entry modal if no passkey registered or WebAuthn unavailable

- [ ] Task 2: Session-scoped decryption key (AC: 2, 3)
  - [ ] After biometric success: derive decryption key in memory (never written to localStorage or sessionStorage)
  - [ ] Store in React context: `DecryptionContext` — cleared on idle timeout
  - [ ] Idle timer: reset on any user interaction; trigger `clearDecryptionKey()` after 15 minutes of inactivity
  - [ ] `useDecryptionKey()` hook — throws if key not present, triggering biometric re-auth

- [ ] Task 3: Patient data decryption flow (AC: 2)
  - [ ] `GET /nutritionist/patients/:id/data` returns ciphertext blob (Story 10.4)
  - [ ] Client: `decryptPatientData(ciphertext, iv, decryptionKey)` — AES-GCM decrypt using key from `DecryptionContext`
  - [ ] Decrypted data lives only in React state — never serialized or cached
  - [ ] Component unmount: explicitly null the decrypted state

- [ ] Task 4: Biometric lock screen component (AC: 1, 3)
  - [ ] `BiometricLockOverlay` — covers patient detail when `decryptionKey` is null
  - [ ] Shows "Authenticate to view patient data" with biometric/password CTA
  - [ ] Transparent backdrop — patient is aware they're on a locked page, not confused by blank screen

## Dev Notes

### WebAuthn for Web Biometrics

```typescript
// apps/web/src/lib/webauthn.ts
export async function authenticateWithBiometric(challenge: Uint8Array): Promise<boolean> {
  try {
    const credential = await navigator.credentials.get({
      publicKey: {
        challenge,
        userVerification: 'required', // Forces biometric
        rpId: window.location.hostname,
      },
    });
    return credential !== null;
  } catch {
    return false; // User cancelled or unavailable
  }
}
```

### DecryptionContext

```typescript
// apps/web/src/contexts/DecryptionContext.tsx
interface DecryptionContextValue {
  decryptionKey: CryptoKey | null;
  authenticate: () => Promise<boolean>;
  clearKey: () => void;
}

export const DecryptionContext = createContext<DecryptionContextValue>(null!);

export function DecryptionProvider({ children }: { children: ReactNode }) {
  const [key, setKey] = useState<CryptoKey | null>(null);
  const idleTimerRef = useRef<NodeJS.Timeout>();

  const resetIdleTimer = useCallback(() => {
    clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => setKey(null), 15 * 60 * 1000);
  }, []);

  // Reset timer on any user interaction
  useEffect(() => {
    document.addEventListener('mousemove', resetIdleTimer);
    document.addEventListener('keydown', resetIdleTimer);
    return () => {
      document.removeEventListener('mousemove', resetIdleTimer);
      document.removeEventListener('keydown', resetIdleTimer);
    };
  }, [resetIdleTimer]);

  // ...
}
```

### Dependency: Story 10.4

The decryption algorithm (AES-GCM, key derivation) is defined in Story 10.4. This story consumes those shared crypto utilities from `@nutri-lens/shared/crypto`.

### Source Tree

- `apps/web/src/lib/webauthn.ts` — NEW
- `apps/web/src/contexts/DecryptionContext.tsx` — NEW
- `apps/web/src/hooks/useDecryptionKey.ts` — NEW
- `apps/web/src/components/patients/BiometricLockOverlay.tsx` — NEW
- `apps/web/src/app/(dashboard)/patients/[id]/page.tsx` — NEW (patient detail with lock overlay)

### References

- [Source: epics.md#Epic11-Story11.5] NFR-S5
- [Source: stories/10-4-e2ee-client-side-encryption.md] Ciphertext format, AES-GCM, crypto utilities
- [Source: stories/1-9-biometric-authentication.md] Biometric pattern (mobile reference)

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
