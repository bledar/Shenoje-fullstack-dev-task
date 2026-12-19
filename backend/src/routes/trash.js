import { Router } from "express";
import { query } from "../db.js";
import { notFound } from "../errors.js";
import { EXCERPT_SQL } from "../sql.js";
import { parseId } from "../validation.js";

export const trashRouter = Router();

// Only the owner can trash a note, so "the user's trash" means notes they own
// that have a trash row. Any other note, including one shared with the user,
// is simply not in their trash: 404, as the README asks for the trash routes.
const NOT_IN_TRASH = "Shënimi nuk u gjet në kosh.";

// GET /api/trash: the user's trashed notes, most recently trashed first.
trashRouter.get("/", async (req, res) => {
  const { rows } = await query(
    `SELECT n.id, n.title, ${EXCERPT_SQL} AS excerpt,
            n.meeting_at, n.duration_sec, n.updated_at,
            t.created_at AS trashed_at
       FROM trash t
       JOIN notes n ON n.id = t.note_id
      WHERE n.user_id = $1
      ORDER BY t.created_at DESC, t.id DESC`,
    [req.user.id],
  );
  res.json({ success: true, notes: rows });
});

// POST /api/trash/:id/restore: delete the trash row; the note comes back
// for its owner and for everyone it is shared with.
trashRouter.post("/:id/restore", async (req, res) => {
  const id = parseId(req.params.id);
  const { rowCount } = await query(
    `DELETE FROM trash t
      USING notes n
      WHERE t.note_id = $1
        AND n.id = t.note_id
        AND n.user_id = $2`,
    [id, req.user.id],
  );
  if (rowCount === 0) throw notFound(NOT_IN_TRASH);
  res.json({ success: true, message: "Shënimi u rikthye." });
});

// DELETE /api/trash/:id: delete a trashed note permanently. Only a note
// already in the trash can be deleted; its trash row and shares are removed
// by ON DELETE CASCADE.
trashRouter.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const { rowCount } = await query(
    `DELETE FROM notes n
      WHERE n.id = $1
        AND n.user_id = $2
        AND EXISTS (SELECT 1 FROM trash t WHERE t.note_id = n.id)`,
    [id, req.user.id],
  );
  if (rowCount === 0) throw notFound(NOT_IN_TRASH);
  res.json({ success: true, message: "Shënimi u fshi përgjithmonë." });
});
