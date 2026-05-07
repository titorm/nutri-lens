import { UnauthorizedException } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';

// Inline mock factories to avoid jest hoisting issues
jest.mock('jwks-rsa', () => {
  const mockGetSigningKey = jest.fn();
  const clientInstance = { getSigningKey: mockGetSigningKey };
  const factory = jest.fn().mockReturnValue(clientInstance);
  // Expose for access in tests
  (factory as unknown as Record<string, unknown>).__mockGetSigningKey = mockGetSigningKey;
  return factory;
});

jest.mock('jsonwebtoken', () => ({
  verify: jest.fn(),
  decode: jest.fn().mockReturnValue({ header: { kid: 'test-kid' }, payload: {} }),
}));

// Import after mocks are set up
import { AuthGuard } from './auth.guard';
import * as jwt from 'jsonwebtoken';
import * as jwksRsa from 'jwks-rsa';

const mockJwksFactory = jwksRsa as jest.MockedFunction<typeof jwksRsa>;
const mockJwtVerify = jwt.verify as jest.Mock;
const mockJwtDecode = jwt.decode as jest.Mock;

function getMockGetSigningKey(): jest.Mock {
  return (mockJwksFactory as unknown as Record<string, unknown>).__mockGetSigningKey as jest.Mock;
}

function makeContext(authHeader?: string): { ctx: ExecutionContext; request: Record<string, unknown> } {
  const request: Record<string, unknown> = {
    headers: { authorization: authHeader },
    user: undefined,
  };
  const ctx = {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  return { ctx, request };
}

describe('AuthGuard', () => {
  let guard: AuthGuard;

  beforeEach(() => {
    jest.clearAllMocks();
    mockJwtDecode.mockReturnValue({ header: { kid: 'test-kid' }, payload: {} });
    guard = new AuthGuard();
  });

  it('throws UnauthorizedException when no Authorization header', async () => {
    const { ctx } = makeContext(undefined);
    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException when Authorization header is not Bearer', async () => {
    const { ctx } = makeContext('Basic sometoken');
    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('injects user_id into request on valid JWT', async () => {
    const mockPublicKey = 'mock-public-key';
    getMockGetSigningKey().mockResolvedValue({ getPublicKey: () => mockPublicKey });
    mockJwtVerify.mockReturnValue({ sub: 'user-uid-123' });

    const { ctx, request } = makeContext('Bearer valid.jwt.token');
    const result = await guard.canActivate(ctx);

    expect(result).toBe(true);
    expect(request.user).toEqual({ user_id: 'user-uid-123' });
  });

  it('throws UnauthorizedException when JWT verification fails', async () => {
    getMockGetSigningKey().mockResolvedValue({ getPublicKey: () => 'mock-key' });
    mockJwtVerify.mockImplementation(() => {
      throw new Error('invalid signature');
    });

    const { ctx } = makeContext('Bearer invalid.jwt.token');
    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException when signing key fetch fails', async () => {
    getMockGetSigningKey().mockRejectedValue(new Error('JWKS fetch failed'));

    const { ctx } = makeContext('Bearer some.jwt.token');
    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException when token has no kid', async () => {
    mockJwtDecode.mockReturnValue({ header: {}, payload: {} });

    const { ctx } = makeContext('Bearer no.kid.token');
    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });
});
