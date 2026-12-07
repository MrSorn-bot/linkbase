import { describe, expect, it } from 'vitest';

import { HANDLE_MAX, handleSchema } from '@/lib/validation/handle';

import { suggestHandleCandidates } from './suggest-handles';

describe('suggestHandleCandidates', () => {
  it('builds candidates from the email local part, in order', () => {
    expect(suggestHandleCandidates('gabbas@example.com')).toEqual([
      'gabbas',
      'gabbas-links',
      'gabbas_1',
      'gabbas-2',
      'gabbas_3',
      'gabbas-4',
    ]);
  });

  it('lowercases, drops a +tag and removes characters a handle cannot have', () => {
    expect(suggestHandleCandidates('Gabbas.Dev+news@example.com')[0]).toBe('gabbasdev');
  });

  it('keeps hyphens, underscores and digits from the local part', () => {
    expect(suggestHandleCandidates('mary_jane-doe99@example.com')[0]).toBe('mary_jane-doe99');
  });

  it('drops non-ASCII letters', () => {
    expect(suggestHandleCandidates('josé@example.com')[0]).toBe('jos');
  });

  it('leaves out the bare base when it is too short, but keeps the longer variants', () => {
    expect(suggestHandleCandidates('jo@example.com')).toEqual(['jo-links', 'jo_1', 'jo-2', 'jo_3', 'jo-4']);
  });

  it('pads a one-letter base only through the suffixes', () => {
    expect(suggestHandleCandidates('a@example.com')).toEqual(['a-links', 'a_1', 'a-2', 'a_3', 'a-4']);
  });

  it.each(['...@example.com', '+news@example.com', '@example.com', '', 'é@example.com'])(
    'returns no candidates for %j',
    (email) => {
      expect(suggestHandleCandidates(email)).toEqual([]);
    },
  );

  it(`truncates a long local part so every candidate fits in ${HANDLE_MAX} characters`, () => {
    const candidates = suggestHandleCandidates(`${'a'.repeat(40)}@example.com`);
    expect(candidates[0]).toBe('a'.repeat(HANDLE_MAX));
    expect(candidates[1]).toBe(`${'a'.repeat(HANDLE_MAX - '-links'.length)}-links`);
    for (const candidate of candidates) expect(candidate.length).toBeLessThanOrEqual(HANDLE_MAX);
  });

  it.each(['gabbas@example.com', 'Gabbas.Dev+news@example.com', 'jo@example.com', `${'b'.repeat(45)}@x.com`])(
    'returns only valid, unique handles for %j',
    (email) => {
      const candidates = suggestHandleCandidates(email);
      expect(new Set(candidates).size).toBe(candidates.length);
      for (const candidate of candidates) {
        expect(handleSchema.safeParse(candidate)).toMatchObject({ success: true, data: candidate });
      }
    },
  );
});
