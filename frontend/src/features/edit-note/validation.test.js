import { describe, expect, test } from 'vitest';
import { BODY_MAX, TITLE_MAX, validateBody, validateTitle } from './validation.js';

// The same rules as the API's zod schema (backend/src/validation.js).
describe('validateTitle', () => {
  test('an empty or blank title is rejected', () => {
    expect(validateTitle('')).toBe('Titulli nuk mund të jetë bosh.');
    expect(validateTitle('   ')).toBe('Titulli nuk mund të jetë bosh.');
  });

  test('up to 200 characters after trimming is fine', () => {
    expect(validateTitle('Takimi javor')).toBeUndefined();
    expect(validateTitle(`  ${'a'.repeat(TITLE_MAX)}  `)).toBeUndefined();
  });

  test('201 characters is too long', () => {
    expect(validateTitle('a'.repeat(TITLE_MAX + 1))).toMatch(/deri në 200 karaktere/);
  });
});

describe('validateBody', () => {
  test('an empty body is fine', () => {
    expect(validateBody('')).toBeUndefined();
  });

  test('50,000 characters is the limit', () => {
    expect(validateBody('a'.repeat(BODY_MAX))).toBeUndefined();
    expect(validateBody('a'.repeat(BODY_MAX + 1))).toMatch(/deri në 50 000 karaktere/);
  });

  test('characters are counted like Postgres does: an emoji is one character, not two', () => {
    expect(validateBody('😀'.repeat(BODY_MAX))).toBeUndefined();
  });
});
