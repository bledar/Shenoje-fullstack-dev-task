import cors from "cors";
import express from "express";
import { query } from "./db.js";
import { loadUser, requireUser } from "./middleware/auth.js";
import { errorHandler, routeNotFound } from "./middleware/errors.js";
import { notesRouter } from "./routes/notes.js";
import { trashRouter } from "./routes/trash.js";

export const app = express();
app.disable("x-powered-by");
app.use(cors());
// 1 MB leaves room for a 50 000-character body (Albanian letters can take 2 bytes),
// so an over-long body gets the validation message, not "too large".
app.use(express.json({ limit: "1mb" }));
app.use(loadUser);

app.get("/api/health", async (_req, res) => {
  const { rows } = await query("SELECT count(*)::int AS notes FROM notes");
  res.json({ success: true, ok: true, ...rows[0] });
});

// Unauthenticated helper so the frontend can render a user switcher.
app.get("/api/users", async (_req, res) => {
  const { rows } = await query("SELECT id, name, email FROM users ORDER BY id");
  res.json({ success: true, users: rows });
});

// Routes that need a user. requireUser is per router, so an unknown route
// still gets 404 (not 401) when the header is missing.
app.use("/api/notes", requireUser, notesRouter);
app.use("/api/trash", requireUser, trashRouter);

// Keep these two LAST: anything registered after them is never reached.
app.use(routeNotFound);
app.use(errorHandler);
