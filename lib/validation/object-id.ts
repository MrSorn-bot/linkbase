import { z } from 'zod';

// Validate ids up front: a malformed id would otherwise make Mongoose throw a CastError
// (errors-and-validation.md §2).
export const objectIdSchema = z.string({ error: 'Invalid id' }).regex(/^[a-f\d]{24}$/i, { error: 'Invalid id' });
