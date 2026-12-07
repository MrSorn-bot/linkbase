import { HANDLE_MAX, handleSchema } from '@/lib/validation/handle';

const SUFFIXES = ['', '-links', '_1', '-2', '_3', '-4'];

/**
 * Username ideas from the email's local part: "Gabbas.Dev+news@example.com" → "gabbasdev",
 * "gabbasdev-links", "gabbasdev_1", … Only valid handles are returned, in order, without
 * duplicates. Whether they are taken is checked by the caller.
 */
export function suggestHandleCandidates(email: string): string[] {
  const localPart = email.split('@')[0] ?? '';
  const base = localPart
    .split('+')[0]
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  if (!base) return [];

  const candidates = SUFFIXES.map((suffix) => `${base.slice(0, HANDLE_MAX - suffix.length)}${suffix}`);
  return [...new Set(candidates)].filter((candidate) => handleSchema.safeParse(candidate).success);
}
