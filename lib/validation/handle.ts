import { z } from 'zod';

// Onboarding rules (ui.md → Welcome / onboarding). Shared by the form and the server actions,
// so no server-only imports here.

export const HANDLE_MIN = 3;
export const HANDLE_MAX = 30;
export const HANDLE_PATTERN = /^[a-z0-9_-]+$/;

export const HANDLE_TAKEN = 'That username is taken';

// Checks run in order and the form shows the first failure, so the character rule comes
// before the length rules (as in the design).
export const handleSchema = z
  .string({ error: 'Choose a username' })
  .trim()
  .toLowerCase()
  .min(1, { error: 'Choose a username' })
  .regex(HANDLE_PATTERN, { error: 'Use only lowercase letters, numbers, - and _' })
  .min(HANDLE_MIN, { error: `At least ${HANDLE_MIN} characters` })
  .max(HANDLE_MAX, { error: `At most ${HANDLE_MAX} characters` });

export const claimHandleSchema = z.object({
  handle: handleSchema,
});

export type ClaimHandleInput = z.infer<typeof claimHandleSchema>;
