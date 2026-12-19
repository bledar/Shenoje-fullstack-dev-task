import { formatDate } from '../../../lib/format.js';
import DeleteNoteButton from '../../delete-note/DeleteNoteButton.jsx';
import RestoreNoteButton from '../../restore-note/RestoreNoteButton.jsx';

// One trashed note with its two actions (each its own feature).
export default function TrashRow({ note, confirming, onAskConfirm, onCancelConfirm }) {
  return (
    <li className={`flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6 ${confirming ? 'bg-red-50/50' : ''}`}>
      <div className="mr-auto min-w-0">
        <p className="font-medium break-words">{note.title}</p>
        <p className="text-xs text-slate-500">Hedhur në kosh më {formatDate(note.trashed_at)}</p>
      </div>
      <RestoreNoteButton noteId={note.id} />
      <DeleteNoteButton
        noteId={note.id}
        confirming={confirming}
        onAskConfirm={onAskConfirm}
        onCancelConfirm={onCancelConfirm}
      />
    </li>
  );
}
