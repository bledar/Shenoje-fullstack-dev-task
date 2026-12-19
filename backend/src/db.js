import pg from 'pg';

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// Without a listener, an idle client losing its connection (e.g. Postgres
// restarts) emits an unhandled 'error' and crashes the process.
pool.on('error', (err) => console.error('[pg pool]', err));

// Use parameterised queries only: query('SELECT * FROM users WHERE id = $1', [id])
export const query = (text, params) => pool.query(text, params);
