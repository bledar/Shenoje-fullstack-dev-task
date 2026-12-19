import { Router } from "express";
import { query } from "../db.js";
import { forbidden, notFound } from "../errors.js";
import { noteUpdateSchema, parseBody, parseId } from "../validation.js";

export const notesRouter = Router();

const EXCERPT_LIMIT = 160;
// Plain-text preview for note cards, so lists never send the full Markdown body.
// Strips Markdown at line starts (headings, quotes, bullets, checkboxes,
// numbered lists) and inline * _ ` ~, collapses whitespace, keeps 160 characters.
const EXCERPT_SQL = `
  left(
    btrim(regexp_replace(
      regexp_replace(n.body, '^\\s*([#>]+|[-+*]\\s+(\\[[ xX]\\]\\s*)?|\\d+\\.\\s+)|[*_\`~]', '', 'gn'),
      '\\s+', ' ', 'g')),
    ${EXCERPT_LIMIT})`;

// GET /api/notes: the user's own notes, not in the trash, newest meeting first.
notesRouter.get("/", async (req, res) => {
  const { rows } = await query(
    `SELECT n.id, n.title, ${EXCERPT_SQL} AS excerpt,
            n.meeting_at, n.duration_sec, n.updated_at,
            (SELECT count(*)::int FROM note_shares s WHERE s.note_id = n.id) AS share_count
       FROM notes n
      WHERE n.user_id = $1
        AND NOT EXISTS (SELECT 1 FROM trash t WHERE t.note_id = n.id)
      ORDER BY n.meeting_at DESC, n.id DESC`,
    [req.user.id],
  );
  res.json({ success: true, notes: rows });
});

// GET /api/notes/shared: notes shared with the user, with the owner's name.
// A note in its owner's trash is hidden here too. Registered before "/:id"
// so "shared" is never read as a note id.
notesRouter.get("/shared", async (req, res) => {
  const { rows } = await query(
    `SELECT n.id, n.title, ${EXCERPT_SQL} AS excerpt,
            n.meeting_at, n.duration_sec, n.updated_at,
            s.shared_at, u.id AS owner_id, u.name AS owner_name
       FROM note_shares s
       JOIN notes n ON n.id = s.note_id
       JOIN users u ON u.id = n.user_id
      WHERE s.user_id = $1
        AND NOT EXISTS (SELECT 1 FROM trash t WHERE t.note_id = n.id)
      ORDER BY n.meeting_at DESC, n.id DESC`,
    [req.user.id],
  );
  res.json({ success: true, notes: rows });
});

// A note the user can see: one they own or one shared with them, not in the
// trash. Returns undefined otherwise, so callers answer 404 and never reveal
// that someone else's note exists. PATCH and DELETE reuse it to tell
// 403 (visible but not theirs) from 404 (not visible at all).
export async function findVisibleNote(noteId, userId) {
  const { rows } = await query(
    `SELECT n.id, n.title, n.body, n.meeting_at, n.duration_sec,
            n.created_at, n.updated_at,
            (n.user_id = $2) AS is_owner,
            u.id AS owner_id, u.name AS owner_name,
            s.shared_at
       FROM notes n
       JOIN users u ON u.id = n.user_id
       LEFT JOIN note_shares s ON s.note_id = n.id AND s.user_id = $2
      WHERE n.id = $1
        AND (n.user_id = $2 OR s.user_id IS NOT NULL)
        AND NOT EXISTS (SELECT 1 FROM trash t WHERE t.note_id = n.id)`,
    [noteId, userId],
  );
  return rows[0];
}

// GET /api/notes/:id: one note with its full body. `is_owner` tells the
// frontend whether to show the editor or the read-only view.
notesRouter.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const note = await findVisibleNote(id, req.user.id);
  if (!note) throw notFound();
  res.json({ success: true, note });
});

// The note the user is allowed to change: visible to them (else 404) and
// theirs (else 403, because a reader can see it but may not change it).
async function findOwnNote(noteId, user, forbiddenMessage) {
  const note = await findVisibleNote(noteId, user.id);
  if (!note) throw notFound();
  if (!note.is_owner) throw forbidden(forbiddenMessage);
  return note;
}

// PATCH /api/notes/:id: edit the title and/or body of the user's own note.
notesRouter.patch("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const changes = parseBody(noteUpdateSchema, req.body);
  await findOwnNote(id, req.user, "Ky shënim është ndarë me ju vetëm për lexim. Vetëm pronari mund ta ndryshojë.");

  // The WHERE repeats the owner and trash checks, so a note trashed between
  // the check above and this update is not changed (rowCount 0 -> 404).
  // COALESCE keeps a field that was not sent; an empty body ("") is a real value.
  const { rowCount } = await query(
    `UPDATE notes n
        SET title = COALESCE($1, n.title),
            body = COALESCE($2, n.body),
            updated_at = now()
      WHERE n.id = $3
        AND n.user_id = $4
        AND NOT EXISTS (SELECT 1 FROM trash t WHERE t.note_id = n.id)`,
    [changes.title ?? null, changes.body ?? null, id, req.user.id],
  );
  if (rowCount === 0) throw notFound();

  const note = await findVisibleNote(id, req.user.id);
  res.json({ success: true, message: "Shënimi u ruajt.", note });
});

// DELETE /api/notes/:id: move the user's own note to the trash.
// Only a trash row is added; the note itself is not changed.
notesRouter.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  await findOwnNote(id, req.user, "Vetëm pronari mund ta hedhë këtë shënim në kosh.");

  // ON CONFLICT: if the note was trashed in the meantime, nothing is inserted
  // and the user gets 404, the same as for any note already in the trash.
  const { rowCount } = await query(
    `INSERT INTO trash (user_id, note_id)
     VALUES ($1, $2)
     ON CONFLICT (note_id) DO NOTHING`,
    [req.user.id, id],
  );
  if (rowCount === 0) throw notFound();

  res.json({ success: true, message: "Shënimi u hodh në kosh." });
});
