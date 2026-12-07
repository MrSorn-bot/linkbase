import { z } from 'zod';

import type { ActionResult } from '@/lib/types/action-result';

// errors-and-validation.md §3
export function validationFailure<T extends z.ZodObject>(
  error: z.ZodError<z.infer<T>>,
): ActionResult<never, Extract<keyof z.infer<T>, string>> {
  const { fieldErrors, formErrors } = z.flattenError(error);
  return {
    ok: false,
    fieldErrors: fieldErrors as Partial<Record<Extract<keyof z.infer<T>, string>, string[]>>,
    formError: formErrors[0],
  };
}
