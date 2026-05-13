import * as SecureStore from 'expo-secure-store';

jest.mock('expo-secure-store');

const mockSecureStore = SecureStore as jest.Mocked<typeof SecureStore>;

import { storeKeyEnvelope, retrieveKeyEnvelope, fetchAndStoreKeyEnvelope } from '@/lib/crypto/key-store';

const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('key-store (V1 stub)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('stores key envelope under user-scoped key', async () => {
    mockSecureStore.setItemAsync.mockResolvedValue(undefined);
    await storeKeyEnvelope('user-123', 'envelope-data');
    expect(mockSecureStore.setItemAsync).toHaveBeenCalledWith('key_envelope_user-123', 'envelope-data');
  });

  it('retrieves key envelope by userId', async () => {
    mockSecureStore.getItemAsync.mockResolvedValue('envelope-data');
    const result = await retrieveKeyEnvelope('user-123');
    expect(result).toBe('envelope-data');
    expect(mockSecureStore.getItemAsync).toHaveBeenCalledWith('key_envelope_user-123');
  });

  it('returns null when no envelope stored', async () => {
    mockSecureStore.getItemAsync.mockResolvedValue(null);
    const result = await retrieveKeyEnvelope('user-123');
    expect(result).toBeNull();
  });
});

describe('fetchAndStoreKeyEnvelope', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls key-envelope endpoint with bearer token', async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => ({ envelope: null }) });
    await fetchAndStoreKeyEnvelope('user-123', 'token-abc');
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/users/key-envelope'),
      expect.objectContaining({ headers: expect.objectContaining({ Authorization: 'Bearer token-abc' }) }),
    );
  });

  it('stores envelope when server returns non-null value', async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => ({ envelope: 'enc-data' }) });
    mockSecureStore.setItemAsync.mockResolvedValue(undefined);
    await fetchAndStoreKeyEnvelope('user-123', 'token-abc');
    expect(mockSecureStore.setItemAsync).toHaveBeenCalledWith('key_envelope_user-123', 'enc-data');
  });

  it('does not store when server returns null envelope (V1 stub)', async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => ({ envelope: null }) });
    await fetchAndStoreKeyEnvelope('user-123', 'token-abc');
    expect(mockSecureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('is non-blocking when fetch throws (network failure)', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'));
    await expect(fetchAndStoreKeyEnvelope('user-123', 'token-abc')).resolves.toBeUndefined();
  });
});
