import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { signUpSchema } from './auth';
import { validationFailure } from './result';

function parseError<T extends z.ZodObject>(schema: T, input: unknown): z.ZodError<z.infer<T>> {
  const result = schema.safeParse(input);
  if (result.success) {
    throw new Error('Expected the input to fail validation');
  }
  return result.error;
}

describe('validationFailure', () => {
  it('returns ok: false with the field errors keyed by field name', () => {
    const error = parseError(signUpSchema, { email: 'nope', password: 'short' });

    const result = validationFailure<typeof signUpSchema>(error);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.fieldErrors?.email).toEqual(['Enter a valid email address']);
    expect(result.fieldErrors?.password).toEqual(['Use at least 8 characters']);
    expect(result.formError).toBeUndefined();
  });

  it('only includes the fields that failed', () => {
    const error = parseError(signUpSchema, { email: 'ada@example.com', password: 'short' });

    const result = validationFailure<typeof signUpSchema>(error);

    if (result.ok) throw new Error('Expected a failure result');
    expect(Object.keys(result.fieldErrors ?? {})).toEqual(['password']);
  });

  it('puts an object-level issue in formError', () => {
    const schema = z
      .object({ password: z.string(), confirm: z.string() })
      .refine((value) => value.password === value.confirm, { error: 'Passwords do not match' });
    const error = parseError(schema, { password: 'one', confirm: 'two' });

    const result = validationFailure<typeof schema>(error);

    if (result.ok) throw new Error('Expected a failure result');
    expect(result.formError).toBe('Passwords do not match');
    expect(result.fieldErrors).toEqual({});
  });

  it('uses only the first form-level message', () => {
    const schema = z
      .object({ a: z.string() })
      .refine(() => false, { error: 'First problem' })
      .refine(() => false, { error: 'Second problem', abort: false });
    const error = parseError(schema, { a: 'x' });

    const result = validationFailure<typeof schema>(error);

    if (result.ok) throw new Error('Expected a failure result');
    expect(result.formError).toBe('First problem');
  });
});
