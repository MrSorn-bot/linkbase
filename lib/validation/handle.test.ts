import { describe, expect, it } from 'vitest';

import { claimHandleSchema, HANDLE_MAX, HANDLE_MIN, handleSchema } from './handle';

const CHARACTERS_ERROR = 'Use only lowercase letters, numbers, - and _';
const EMPTY_ERROR = 'Choose a username';
const MIN_ERROR = `At least ${HANDLE_MIN} characters`;
const MAX_ERROR = `At most ${HANDLE_MAX} characters`;

function firstMessage(result: { success: boolean; error?: { issues: { message: string }[] } }): string | undefined {
  return result.error?.issues[0]?.message;
}

describe('handleSchema', () => {
  it.each(['gabbas', 'gabbas_dev', 'gabbas-dev', 'abc123', '123', 'a_b-c'])('accepts %j', (input) => {
    const result = handleSchema.safeParse(input);
    expect(result.success).toBe(true);
    expect(result.data).toBe(input);
  });

  it('trims and lowercases the handle', () => {
    const result = handleSchema.safeParse('  Gabbas_Dev  ');
    expect(result.success).toBe(true);
    expect(result.data).toBe('gabbas_dev');
  });

  it(`accepts exactly ${HANDLE_MIN} characters`, () => {
    expect(handleSchema.safeParse('a'.repeat(HANDLE_MIN)).success).toBe(true);
  });

  it(`accepts exactly ${HANDLE_MAX} characters`, () => {
    expect(handleSchema.safeParse('a'.repeat(HANDLE_MAX)).success).toBe(true);
  });

  it.each(['', '   '])('rejects %j with the empty message', (input) => {
    const result = handleSchema.safeParse(input);
    expect(result.success).toBe(false);
    expect(firstMessage(result)).toBe(EMPTY_ERROR);
  });

  it.each([undefined, null, 42])('rejects a non-string (%j) with the empty message', (input) => {
    const result = handleSchema.safeParse(input);
    expect(result.success).toBe(false);
    expect(firstMessage(result)).toBe(EMPTY_ERROR);
  });

  it.each(['bad name', 'bad!', 'gabbas.dev', 'émile', 'tab\there', 'slash/no'])(
    'rejects %j with the characters message',
    (input) => {
      const result = handleSchema.safeParse(input);
      expect(result.success).toBe(false);
      expect(firstMessage(result)).toBe(CHARACTERS_ERROR);
    },
  );

  it.each(['a', 'ab', ' ab '])('rejects %j as too short', (input) => {
    const result = handleSchema.safeParse(input);
    expect(result.success).toBe(false);
    expect(firstMessage(result)).toBe(MIN_ERROR);
  });

  it(`rejects ${HANDLE_MAX + 1} characters as too long`, () => {
    const result = handleSchema.safeParse('a'.repeat(HANDLE_MAX + 1));
    expect(result.success).toBe(false);
    expect(firstMessage(result)).toBe(MAX_ERROR);
  });

  it('reports the characters rule before the length rules', () => {
    expect(firstMessage(handleSchema.safeParse('a!'))).toBe(CHARACTERS_ERROR);
    expect(firstMessage(handleSchema.safeParse(`${'a'.repeat(HANDLE_MAX)}!`))).toBe(CHARACTERS_ERROR);
  });
});

describe('claimHandleSchema', () => {
  it('parses the form fields into a normalized handle', () => {
    const result = claimHandleSchema.safeParse({ handle: ' Gabbas ' });
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ handle: 'gabbas' });
  });

  it('drops fields it does not know', () => {
    const result = claimHandleSchema.safeParse({ handle: 'gabbas', userId: 'someone-else' });
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ handle: 'gabbas' });
  });

  it('puts the error on the handle field when it is missing', () => {
    const result = claimHandleSchema.safeParse({});
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['handle']);
    expect(firstMessage(result)).toBe(EMPTY_ERROR);
  });

  it('puts the error on the handle field when it is invalid', () => {
    const result = claimHandleSchema.safeParse({ handle: 'ab' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['handle']);
    expect(firstMessage(result)).toBe(MIN_ERROR);
  });
});
