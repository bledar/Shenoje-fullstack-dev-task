import { formatDate, formatDuration, formatRelative, formatTime } from '../lib/format.js';

// "21 nëntor 2026 · 10:30 · 28 min · Ndryshuar 2 orë më parë"
export default function NoteMeta({ note, showUpdated = false }) {
  return (
    <p className="text-xs text-slate-500">
      {formatDate(note.meeting_at)} · {formatTime(note.meeting_at)} · {formatDuration(note.duration_sec)}
      {showUpdated && <> · Ndryshuar {formatRelative(note.updated_at)}</>}
    </p>
  );
}
