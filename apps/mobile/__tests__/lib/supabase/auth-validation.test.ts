import { authSignInSchema, authSignUpSchema } from '@/lib/supabase/auth-schemas';

describe('authSignInSchema', () => {
  it('accepts valid email and password', () => {
    const result = authSignInSchema.safeParse({ email: 'user@example.com', password: 'password123' });
    expect(result.success).toBe(true);
  });

  it('rejects invalid email format', () => {
    const result = authSignInSchema.safeParse({ email: 'not-an-email', password: 'password123' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path[0]).toBe('email');
    }
  });

  it('rejects password under 8 characters', () => {
    const result = authSignInSchema.safeParse({ email: 'user@example.com', password: '1234567' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const pwIssue = result.error.issues.find(i => i.path[0] === 'password');
      expect(pwIssue?.message).toBe('Password must be at least 8 characters');
    }
  });

  it('rejects empty email', () => {
    const result = authSignInSchema.safeParse({ email: '', password: 'password123' });
    expect(result.success).toBe(false);
  });

  it('rejects empty password', () => {
    const result = authSignInSchema.safeParse({ email: 'user@example.com', password: '' });
    expect(result.success).toBe(false);
  });
});

describe('authSignUpSchema', () => {
  it('accepts valid email and password of exactly 8 chars', () => {
    const result = authSignUpSchema.safeParse({ email: 'user@example.com', password: '12345678' });
    expect(result.success).toBe(true);
  });

  it('rejects password of 7 characters', () => {
    const result = authSignUpSchema.safeParse({ email: 'user@example.com', password: '1234567' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const pwIssue = result.error.issues.find(i => i.path[0] === 'password');
      expect(pwIssue?.message).toBe('Password must be at least 8 characters');
    }
  });

  it('rejects invalid email', () => {
    const result = authSignUpSchema.safeParse({ email: 'bad-email', password: 'password123' });
    expect(result.success).toBe(false);
  });
});
