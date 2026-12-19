// The same rules as the API (backend/src/validation.js), checked in the
// browser so the user sees the problem before saving. The API still checks
// everything; its messages win if they ever differ.
// Each returns an Albanian message, or undefined when the value is valid.

export const TITLE_MAX = 200;
export const BODY_MAX = 50000;

export function validateTitle(value) {
  const title = value.trim();
  if (title === '') return 'Titulli nuk mund të jetë bosh.';
  if (title.length > TITLE_MAX) return `Titulli mund të ketë deri në ${TITLE_MAX} karaktere.`;
  return undefined;
}

export function validateBody(value) {
  // [...value] counts characters as the API and Postgres do (an emoji is 1).
  if ([...value].length > BODY_MAX) return 'Përmbajtja mund të ketë deri në 50 000 karaktere.';
  return undefined;
}
