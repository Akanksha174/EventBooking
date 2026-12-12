import { z } from 'zod';
import { AppError } from './errors.js';

/** Checks untrusted input against a schema, or throws a 400 naming the bad field. */
export function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const result = schema.safeParse(input ?? {});
  if (!result.success) {
    const issue = result.error.issues[0];
    const field = issue.path.join('.');
    throw new AppError(400, field ? `${field}: ${issue.message}` : issue.message);
  }
  return result.data;
}
