# NOTES

## How to run

Setup is the same as in the README. Nothing changed in the database schema or seed data, and no new environment variables were added.

```bash
docker compose up -d                       # or any local Postgres 14+ with db/01 and db/02 loaded
cd backend  && cp .env.example .env && npm install && npm run dev    # http://localhost:4000
cd frontend && npm install && npm run dev                            # http://localhost:5173
```

Tests:

```bash
cd backend  && npm test    # node:test, against the database in backend/.env
cd frontend && npm test    # Vitest + Testing Library, no backend or database needed
```

The tests expect the seed data. They undo their own changes, but if notes were trashed or edited by hand in the app, reset the data first: `docker compose down -v && docker compose up -d`, or with a local Postgres, reload the seed in place: `psql -d shenoje_notes -c "TRUNCATE trash, note_shares, notes, users RESTART IDENTITY CASCADE" -f db/02_seed.sql`.

## Libraries added

**Backend:** none. Only the starter's Express 5, `pg`, `zod` and `node:test` are used.

**Frontend:**

| Library | Why |
|---|---|
| `@tanstack/react-router` | One URL per view, so refresh and the back button work. Routes are defined in code in `src/router.jsx`. Also used to load the note page only when it is opened (`lazyRouteComponent`) and for the unsaved changes warning (`useBlocker`). |
| `@tanstack/react-query` | Server state: caching, loading and error states, and refreshing lists and sidebar counts after an edit, trash, restore or delete. |
| `axios` | One client for every request. An interceptor adds `X-User-Id`, and failed responses become an `ApiError` carrying the API's own `message` and field `errors`. |
| `@tanstack/react-form` | The note editor: field checks, API field errors shown next to the fields, and "unchanged" and "saving" states. |
| `@tanstack/markdown` | Renders note bodies as React elements, never HTML strings. By default it escapes raw HTML and removes `javascript:`, `vbscript:`, `file:` and dangerous `data:` URLs, so user content is safe without a separate sanitiser. About 18 kB minified. |
| `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` (dev) | Frontend tests. Vitest reuses the Vite config, so tests run the same React Compiler build as the app. |
| `babel-plugin-react-compiler` (dev) | Memoises components and hooks automatically, so the code has no hand-written `useMemo` or `useCallback`. |

## Structure

```
backend/src/
  app.js                  middleware order, routers, 404 and error handler last
  routes/notes.js         /api/notes, /shared, /:id (GET, PATCH, DELETE)
  routes/trash.js         /api/trash, /:id/restore, /:id
  middleware/auth.js      loadUser (reads X-User-Id), requireUser (401)
  middleware/errors.js    unknown routes and the single JSON error handler
  errors.js, validation.js, sql.js, db.js

frontend/src/
  router.jsx  main.jsx
  context/AuthContext.jsx current user, saved in localStorage, adds the axios header
  context/UnsavedChangesContext.jsx  lets the user picker ask the editor about unsaved edits
  lib/                    axios client, query client and keys, formatting helpers
  components/             parts used by several features (layout, cards, states, toast, Markdown)
  features/               one folder per feature, holding its components and hooks:
    notes-list  shared-notes-list  note-details  edit-note
    trash-note  trash-list  restore-note  delete-note  switch-user
  test/                   test setup, an in-memory fake API, and renderApp()
                          (*.test.js[x] files sit next to the code they test)
```

## Decisions and trade-offs

### Backend

- **Errors.** Everything that fails leaves through one error handler as `{ success: false, message, code, errors? }`, with Albanian messages.
  - This covers unknown routes, invalid JSON, zod failures, URLs that can't be decoded, request bodies over 1 MB, and unexpected or Postgres errors.
  - Unexpected errors are logged on the server, and the user gets a general message.
  - A body over 1 MB returns `400`, not `413`, to stay within the README's list of status codes.
  - An idle Postgres connection that drops is logged instead of crashing the process.
- **403 vs 404.** One query, `findVisibleNote`, returns a note only if the user owns it or it is shared with them, and it is not in the trash.
  - No note → `404`, so a hidden note's existence is never revealed.
  - Visible but not the user's own → `403`.
  - The trash routes return `404` for someone else's note, as the README asks.
- **Check and change in one statement.** The UPDATE and DELETE statements repeat the owner and trash conditions in their `WHERE`, and trashing uses `ON CONFLICT DO NOTHING`. So two requests at the same moment get a `404` instead of a Postgres error.
- **Validation order.** PATCH checks the id, then the body, then permissions. A malformed body on someone else's note returns `400`, which reveals nothing.
- **Validation details.**
  - Ids must look like `1`, `2`, `3`…: `01`, `+1` and numbers too large for Postgres are rejected as invalid.
  - The 50,000 limit counts characters the way Postgres does, so an emoji counts as 1.
- **Lists never send `body`.** They send a 160-character `excerpt` made in SQL, with Markdown symbols removed, for the card preview.
- **Ordering.** The README gives no order for the shared list, so it uses newest meeting first, the same as "Shënimet e mia".
- **Starter routes.** `/api/users` and `/api/health` now also return `{ success: true, ... }`. Users are under `users`.

### Frontend

- **Current user.** `AuthContext` keeps the user id in React state and saves it in `localStorage`. An axios interceptor, re-added whenever the user changes, sends it as `X-User-Id`.
  - Every query key starts with the user id.
  - Switching user drops all cached user data, so every view reloads and one user's notes never show for another.
- **Errors.** The API's `message` is shown as-is in toasts and error states.
  - "Provo përsëri" (try again) appears only for network and `5xx` errors, which are also the only ones retried automatically.
  - Field errors from the API are put on the form fields with `setErrorMap`. TanStack Form clears them once the field is edited and valid again.
- **Validation is checked twice.** The editor checks the same limits as the API before saving (`features/edit-note/validation.js`), but the API remains the source of truth.
- **Sidebar highlight.** Own and shared notes share one URL (`/notes/:id`), so the URL alone can't say which section a note page belongs to. The sidebar reads `is_owner` from the note (the same cached query as the page, so no extra request): owners see "Shënimet e mia" highlighted, shared readers "Të ndara me mua". Until the note loads, nothing is highlighted rather than the wrong section.
- **Search** filters by title in the browser. The lists are small, and the API has no search parameter.
- **Mobile.** Below 768 px the sidebar becomes a top bar holding the user picker and the three sections as tabs. Checked in headless Chrome at 375 px: no view is wider than the screen, and in Koshi the buttons move under each note's title.
- **Dates without `Intl`.** Chrome ships trimmed locale data without Albanian, so `Intl.DateTimeFormat('sq')` silently shows English there ("27 November 2026"), while Node, and so the tests, show Albanian. `lib/format.js` writes dates, times and "… më parë" out by hand with Albanian month names and plurals.
- **Optional extras that were done:**
  - **Unsaved changes warning:** an in-app dialog for in-app navigation (`useBlocker`), and the browser's own warning on refresh or close.
    - Switching user while editing would also lose the edits, but it isn't a navigation, so `useBlocker` can't see it. The editor registers its "has unsaved changes" check in a small `UnsavedChangesContext`, and the user picker asks it before switching, with the same dialog.
  - **Selecting several notes in Koshi:**
    - It sends one request per note in parallel, using the existing endpoints.
    - Notes that fail stay selected, and the toast shows how many failed and why.
    - Deleting several notes still needs a confirming click.
  - **Frontend tests** (51, Vitest + Testing Library):
    - Unit tests for the axios error handling, the editor's validation rules, the Albanian date formatting, and safe Markdown rendering (raw HTML, `javascript:` links and images).
    - Flow tests render the **whole app** (real routes and providers) at a URL, against a small in-memory fake of the API. The fake is plugged in as the axios adapter, so the app's own interceptors (`X-User-Id`, `ApiError`) still run.
    - They cover the user picker and switching user, the lists, search, loading, empty and error states, shared notes being read-only, editing (saving, field errors from the client and the API, the preview tab, trashing), the unsaved changes dialog (leaving and switching user), and Koshi (restore, the two-click delete, selecting several).
    - The fake API is not the real one: the backend's rules are tested against Postgres in `backend/test`.
- **Bundle.** The note page (editor, form and Markdown) is loaded on demand. The main bundle is 429 kB (141 kB gzipped). Hovering a note card already loads the note page code.

## With more time

- **Bulk endpoints** (`POST /api/trash/restore` and `DELETE /api/trash` with `{ ids }`) running in one transaction, instead of one request per note.
- **A separate test database**, created fresh for each test run, so tests don't depend on the state of the development data.
- **Pagination and searching on the server**, plus indexes in `db/03_indexes.sql`, if the number of notes grows. With 44 notes, neither is needed yet.

## Time spent

About 3 hours.
