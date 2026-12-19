import { query } from '../db.js';
import { unauthorized } from '../errors.js';

// Fake auth: the frontend sends the "logged in" user's id in X-User-Id.
// Treat it as trusted identity, but check that the user exists.
export async function loadUser(req, _res, next) {
  const raw = req.header('X-User-Id');
  if (raw === undefined) return next();
  req.userHeaderSent = true;
  // Only look up a positive whole number that fits a Postgres INTEGER;
  // anything else would make Postgres throw, and is simply an unknown user.
  const id = Number(raw.trim());
  if (!/^[1-9]\d*$/.test(raw.trim()) || id > 2147483647) return next();
  const { rows } = await query('SELECT id, name, email FROM users WHERE id = $1', [id]);
  req.user = rows[0];
  next();
}

export function requireUser(req, _res, next) {
  if (req.user) return next();
  next(
    req.userHeaderSent
      ? unauthorized('Përdoruesi nuk ekziston. Zgjidhni një përdorues tjetër.')
      : unauthorized('Zgjidhni një përdorues për të vazhduar.'),
  );
}
