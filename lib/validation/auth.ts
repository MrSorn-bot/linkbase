import { z } from 'zod';

// Shared by the server actions and the forms. No server-only imports here.

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;

export const emailSchema = z
  .string({ error: 'Enter your email' })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: 'Enter a valid email address' }).max(254, { error: 'Enter a valid email address' }));

// Length only, no composition rules (current NIST guidance).
export const passwordSchema = z
  .string({ error: 'Enter a password' })
  .min(PASSWORD_MIN, { error: `Use at least ${PASSWORD_MIN} characters` })
  .max(PASSWORD_MAX, { error: `Use at most ${PASSWORD_MAX} characters` });

export const signUpSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

// Login doesn't repeat the signup rules: it only needs something to check.
export const logInSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: 'Enter your password' })
    .min(1, { error: 'Enter your password' })
    .max(PASSWORD_MAX, { error: 'Invalid email or password' }),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type LogInInput = z.infer<typeof logInSchema>;
