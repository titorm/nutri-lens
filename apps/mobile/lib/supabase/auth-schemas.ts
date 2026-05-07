import { z } from 'zod';

const emailField = z.string().email();
const passwordField = z
  .string()
  .min(8, 'Password must be at least 8 characters');

export const authSignInSchema = z.object({
  email: emailField,
  password: passwordField,
});

export const authSignUpSchema = z.object({
  email: emailField,
  password: passwordField,
});

export type AuthSignInInput = z.infer<typeof authSignInSchema>;
export type AuthSignUpInput = z.infer<typeof authSignUpSchema>;
