import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/app.js';
import { pool } from '../src/db.js';

// These tests run against the real database from .env. Anything a test
// changes is put back in a `finally`, even when an assertion fails, so the
// seed data is the same after the run as before it.
//
// Seed data used: note 1 and note 21 belong to user 1 (Arta); note 21 is
// shared with user 3 (Drita); nothing of user 1's is shared with user 4 (Erion).

let server;
const call = async (path, { user, json, ...init } = {}) => {
  if (!server) {
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
  }
  const headers = { ...init.headers };
  if (user !== undefined) headers['X-User-Id'] = String(user);
  if (json !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = typeof json === 'string' ? json : JSON.stringify(json);
  }
  const { port } = server.address();
  return fetch(`http://localhost:${port}${path}`, { ...init, headers });
};

// Every error must be our JSON shape, never Express's HTML page.
async function assertError(res, status, code) {
  assert.equal(res.status, status);
  assert.match(res.headers.get('content-type') ?? '', /application\/json/);
  const body = await res.json();
  assert.equal(body.success, false);
  assert.equal(typeof body.message, 'string');
  assert.ok(body.message.trim().length > 0, 'message must not be empty');
  if (code) assert.equal(body.code, code);
  return body;
}

// The notes a test could change if the API had a bug (a PATCH that should be
// refused but is not). Saved before and written back after every test.
const GUARDED_NOTES = [1, 21];
let saved;
let trashedBefore;

async function snapshotNotes() {
  const { rows } = await pool.query(
    'SELECT id, title, body, updated_at FROM notes WHERE id = ANY($1)',
    [GUARDED_NOTES],
  );
  return rows;
}

async function restoreNotes() {
  for (const n of saved) {
    await pool.query(
      'UPDATE notes SET title = $1, body = $2, updated_at = $3 WHERE id = $4',
      [n.title, n.body, n.updated_at, n.id],
    );
  }
}

before(async () => {
  saved = await snapshotNotes();
  assert.equal(saved.length, GUARDED_NOTES.length, 'seed notes 1 and 21 must exist');
  const { rows } = await pool.query('SELECT note_id FROM trash');
  trashedBefore = new Set(rows.map((r) => r.note_id));
  assert.ok(!trashedBefore.has(21), 'note 21 must not be in the trash before the tests (reset the DB)');
});

// One after() hook, so the restore runs before the pool is closed.
after(async () => {
  try {
    await restoreNotes();
  } finally {
    server?.close();
    await pool.end();
  }
});

describe('authorization', () => {
  test('editing a note shared with you returns 403', async () => {
    try {
      const res = await call('/api/notes/21', {
        method: 'PATCH',
        user: 3,
        json: { title: 'Ndryshim nga Drita' },
      });
      await assertError(res, 403, 'FORBIDDEN');

      // And the note really was not changed.
      const { rows } = await pool.query('SELECT title FROM notes WHERE id = 21');
      assert.equal(rows[0].title, saved.find((n) => n.id === 21).title);
    } finally {
      await restoreNotes();
    }
  });

  test("reading someone else's note that isn't shared with you returns 404", async () => {
    const res = await call('/api/notes/1', { user: 4 });
    await assertError(res, 404, 'NOT_FOUND');

    // Sanity check: the owner can read it, so the 404 is about visibility.
    const own = await call('/api/notes/1', { user: 1 });
    assert.equal(own.status, 200);
  });

  test('a missing X-User-Id returns 401', async () => {
    await assertError(await call('/api/notes'), 401, 'UNAUTHORIZED');
  });

  test('an unknown X-User-Id returns 401', async () => {
    await assertError(await call('/api/notes', { user: 999999 }), 401, 'UNAUTHORIZED');
    await assertError(await call('/api/notes', { user: 'abc' }), 401, 'UNAUTHORIZED');
  });
});

describe('trash', () => {
  const sharedIdsFor = async (user) => {
    const res = await call('/api/notes/shared', { user });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    return body.notes.map((n) => n.id);
  };

  test('a trashed note leaves the shared list and comes back after restore', async () => {
    try {
      assert.ok((await sharedIdsFor(3)).includes(21), 'note 21 is shared with user 3 to begin with');

      const trash = await call('/api/notes/21', { method: 'DELETE', user: 1 });
      assert.equal(trash.status, 200);
      assert.equal((await trash.json()).success, true);

      assert.ok(!(await sharedIdsFor(3)).includes(21), 'trashed note must be hidden from user 3');
      // Hidden from the single-note route too.
      await assertError(await call('/api/notes/21', { user: 3 }), 404, 'NOT_FOUND');

      const restore = await call('/api/trash/21/restore', { method: 'POST', user: 1 });
      assert.equal(restore.status, 200);
      assert.equal((await restore.json()).success, true);

      assert.ok((await sharedIdsFor(3)).includes(21), 'restored note is back for user 3');
    } finally {
      // If the test stopped between trash and restore, take note 21 out of the trash.
      if (!trashedBefore.has(21)) {
        await pool.query('DELETE FROM trash WHERE note_id = 21');
      }
    }
  });
});

describe('our own 400, 404 errors', () => {
  test('invalid JSON returns 400 INVALID_JSON', async () => {
    try {
      const res = await call('/api/notes/1', { method: 'PATCH', user: 1, json: '{oops' });
      await assertError(res, 400, 'INVALID_JSON');
    } finally {
      await restoreNotes();
    }
  });

  test('an invalid id returns 400 INVALID_ID', async () => {
    await assertError(await call('/api/notes/abc', { user: 1 }), 400, 'INVALID_ID');
    await assertError(await call('/api/notes/0', { user: 1 }), 400, 'INVALID_ID');
    await assertError(await call('/api/notes/-1', { user: 1 }), 400, 'INVALID_ID');
  });

  test('an unknown /api route returns a JSON 404', async () => {
    await assertError(await call('/api/nuk-ekziston', { user: 1 }), 404, 'NOT_FOUND');
    // Without a user it is still 404, not 401.
    await assertError(await call('/api/nuk-ekziston'), 404, 'NOT_FOUND');
  });

  for (const [name, json] of [
    ['a blank title', { title: '   ' }],
    ['an unknown field', { title: 'Titull', color: 'red' }],
    ['an empty object', {}],
  ]) {
    test(`${name} returns 400 VALIDATION_ERROR`, async () => {
      try {
        const res = await call('/api/notes/1', { method: 'PATCH', user: 1, json });
        await assertError(res, 400, 'VALIDATION_ERROR');
      } finally {
        await restoreNotes();
      }
    });
  }
});
