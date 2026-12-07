import { describe, expect, it } from 'vitest';

import {
  emailSchema,
  logInSchema,
  PASSWORD_MAX,
  PASSWORD_MIN,
  passwordSchema,
  signUpSchema,
} from './auth';

function firstMessage(result: { success: boolean; error?: { issues: { message: string }[] } }): string | undefined {
  return result.error?.issues[0]?.message;
}

describe('emailSchema', () => {
  it('accepts a valid email', () => {
    const result = emailSchema.safeParse('ada@example.com');
    expect(result.success).toBe(true);
    expect(result.data).toBe('ada@example.com');
  });

  it('trims and lowercases the email', () => {
    const result = emailSchema.safeParse('  Ada@Example.COM  ');
    expect(result.success).toBe(true);
    expect(result.data).toBe('ada@example.com');
  });

  it('rejects a non-string with "Enter your email"', () => {
    const result = emailSchema.safeParse(undefined);
    expect(result.success).toBe(false);
    expect(firstMessage(result)).toBe('Enter your email');
  });

  it.each(['', '   ', 'not-an-email', 'ada@', '@example.com', 'ada example@example.com'])(
    'rejects %j with "Enter a valid email address"',
    (input) => {
      const result = emailSchema.safeParse(input);
      expect(result.success).toBe(false);
      expect(firstMessage(result)).toBe('Enter a valid email address');
    },
  );

  it('rejects an email longer than 254 characters', () => {
    const domain = '@example.com';
    const local = 'a'.repeat(255 - domain.length);
    const result = emailSchema.safeParse(`${local}${domain}`);
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.message)).toContain('Enter a valid email address');
  });
});

describe('passwordSchema', () => {
  it('accepts a password of exactly the minimum length', () => {
    expect(passwordSchema.safeParse('a'.repeat(PASSWORD_MIN)).success).toBe(true);
  });

  it('accepts a password of exactly the maximum length', () => {
    expect(passwordSchema.safeParse('a'.repeat(PASSWORD_MAX)).success).toBe(true);
  });

  it('does not require any character mix', () => {
    expect(passwordSchema.safeParse('aaaaaaaa').success).toBe(true);
  });

  it('rejects a password one character too short', () => {
    const result = passwordSchema.safeParse('a'.repeat(PASSWORD_MIN - 1));
    expect(result.success).toBe(false);
    expect(firstMessage(result)).toBe(`Use at least ${PASSWORD_MIN} characters`);
  });

  it('rejects a password one character too long', () => {
    const result = passwordSchema.safeParse('a'.repeat(PASSWORD_MAX + 1));
    expect(result.success).toBe(false);
    expect(firstMessage(result)).toBe(`Use at most ${PASSWORD_MAX} characters`);
  });

  it('rejects a non-string with "Enter a password"', () => {
    const result = passwordSchema.safeParse(undefined);
    expect(result.success).toBe(false);
    expect(firstMessage(result)).toBe('Enter a password');
  });
});

describe('signUpSchema', () => {
  it('accepts a valid email and password and normalizes the email', () => {
    const result = signUpSchema.safeParse({ email: ' Ada@Example.com ', password: 'correct horse' });
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ email: 'ada@example.com', password: 'correct horse' });
  });

  it('reports errors on both fields', () => {
    const result = signUpSchema.safeParse({ email: 'nope', password: 'short' });
    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((issue) => issue.path[0]);
    expect(paths).toContain('email');
    expect(paths).toContain('password');
  });
});

describe('logInSchema', () => {
  it('accepts a password shorter than the sign-up minimum', () => {
    const result = logInSchema.safeParse({ email: 'ada@example.com', password: 'x' });
    expect(result.success).toBe(true);
  });

  it('rejects an empty password with "Enter your password"', () => {
    const result = logInSchema.safeParse({ email: 'ada@example.com', password: '' });
    expect(result.success).toBe(false);
    expect(firstMessage(result)).toBe('Enter your password');
  });

  it('rejects a missing password with "Enter your password"', () => {
    const result = logInSchema.safeParse({ email: 'ada@example.com' });
    expect(result.success).toBe(false);
    expect(firstMessage(result)).toBe('Enter your password');
  });

  it('rejects an over-long password with the generic message', () => {
    const result = logInSchema.safeParse({ email: 'ada@example.com', password: 'a'.repeat(PASSWORD_MAX + 1) });
    expect(result.success).toBe(false);
    expect(firstMessage(result)).toBe('Invalid email or password');
  });

  it('applies the same email rules as sign-up', () => {
    const result = logInSchema.safeParse({ email: 'nope', password: 'whatever' });
    expect(result.success).toBe(false);
    expect(firstMessage(result)).toBe('Enter a valid email address');
  });
});
