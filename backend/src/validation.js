import { z } from 'zod';
import { badRequest } from './errors.js';

// Postgres INTEGER max. A larger id would make Postgres throw "out of range",
// so we reject it here as an invalid id instead.
const MAX_INT = 2147483647;

const idSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .refine((n) => n <= MAX_INT);

export const noteUpdateSchema = z
  .object(
    {
      title: z
        .string({ invalid_type_error: 'Titulli duhet të jetë tekst.' })
        .trim()
        .min(1, 'Titulli nuk mund të jetë bosh.')
        .max(200, 'Titulli mund të ketë deri në 200 karaktere.')
        .optional(),
      body: z
        .string({ invalid_type_error: 'Përmbajtja duhet të jetë tekst.' })
        // Count characters as Postgres does: [...s] splits by code point, so an
        // emoji is 1 character, not the 2 UTF-16 units .max() would count.
        .refine((s) => [...s].length <= 50000, 'Përmbajtja mund të ketë deri në 50 000 karaktere.')
        .optional(),
    },
    {
      required_error: 'Të dhënat e shënimit mungojnë.',
      invalid_type_error: 'Të dhënat e shënimit nuk janë të vlefshme.',
    },
  )
  .strict()
  .refine((d) => d.title !== undefined || d.body !== undefined, {
    message: 'Dërgoni të paktën titullin ose përmbajtjen.',
  });

// Returns the id as a number, or throws our own 400.
export function parseId(value) {
  const result = idSchema.safeParse(value);
  if (!result.success) throw badRequest('Identifikuesi i shënimit nuk është i vlefshëm.', { code: 'INVALID_ID' });
  return result.data;
}

// Returns the parsed data, or throws a 400 with the first message and
// per-field `errors` (e.g. { title: '...' }) so the UI can show them by the field.
export function parseBody(schema, data) {
  const result = schema.safeParse(data);
  if (result.success) return result.data;

  const errors = {};
  let message;
  for (const issue of result.error.issues) {
    const text =
      issue.code === 'unrecognized_keys'
        ? `Fusha të panjohura: ${issue.keys.join(', ')}.`
        : issue.message;
    message ??= text;
    const field = issue.path[0];
    if (field !== undefined) errors[field] ??= text;
  }
  throw badRequest(message, { code: 'VALIDATION_ERROR', errors });
}
