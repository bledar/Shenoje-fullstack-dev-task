import { Link } from '@tanstack/react-router';
import { formatDate, formatDuration } from '../lib/format.js';

// One card in "Shënimet e mia" / "Të ndara me mua". The excerpt is plain text
// from the API; React escapes it, so note content is never rendered as HTML.
export default function NoteCard({ note }) {
  const badge = note.owner_name
    ? `Nga ${note.owner_name}`
    : note.share_count > 0
      ? `E ndarë me ${note.share_count}`
      : null;

  return (
    <Link
      to="/notes/$noteId"
      params={{ noteId: String(note.id) }}
      className="block rounded-lg border border-slate-200 p-4 hover:border-brand-500 hover:shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
    >
      <article>
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 font-medium break-words">{note.title}</h3>
          {badge && (
            <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{badge}</span>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {formatDate(note.meeting_at)} · {formatDuration(note.duration_sec)}
        </p>
        {note.excerpt && <p className="mt-3 line-clamp-2 text-sm text-slate-600">{note.excerpt}</p>}
      </article>
    </Link>
  );
}
