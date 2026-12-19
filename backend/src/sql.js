// SQL fragments shared by several routes. They are constant text with no
// user input, so putting them into a query string is safe.

const EXCERPT_LIMIT = 160;

// Plain-text preview for note cards, so lists never send the full Markdown body.
// Expects the notes table to be aliased `n`.
// Strips Markdown at line starts (headings, quotes, bullets, checkboxes,
// numbered lists) and inline * _ ` ~, collapses whitespace, keeps 160 characters.
export const EXCERPT_SQL = `
  left(
    btrim(regexp_replace(
      regexp_replace(n.body, '^\\s*([#>]+|[-+*]\\s+(\\[[ xX]\\]\\s*)?|\\d+\\.\\s+)|[*_\`~]', '', 'gn'),
      '\\s+', ' ', 'g')),
    ${EXCERPT_LIMIT})`;
