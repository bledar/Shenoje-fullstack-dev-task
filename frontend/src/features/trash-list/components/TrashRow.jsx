import { formatDate } from '../../../lib/format.js';
import DeleteNoteButton from '../../delete-note/DeleteNoteButton.jsx';
import RestoreNoteButton from '../../restore-note/RestoreNoteButton.jsx';

// One trashed note: a checkbox for multi-select and its two actions
// (each its own feature).
export default function TrashRow({ note, selected, onToggleSelected, confirming, onAskConfirm, onCancelConfirm }) {
  const background = confirming ? 'bg-red-50/50' : selected ? 'bg-brand-50/50' : '';
  return (
    <li className={`flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6 ${background}`}>
      <input
        type="checkbox"
        checked={selected}
        onChange={onToggleSelected}
        aria-label={`Zgjidh „${note.title}”`}
        className="size-4 shrink-0 accent-brand-600"
      />
      <div className="mr-auto min-w-0 flex-1">
        <p className="font-medium break-words">{note.title}</p>
        <p className="text-xs text-slate-500">Hedhur në kosh më {formatDate(note.trashed_at)}</p>
      </div>
      {/* On a phone the actions get their own line under the title (indented past the checkbox). */}
      <div className="flex w-full flex-wrap gap-2 pl-7 sm:w-auto sm:pl-0">
        <RestoreNoteButton noteId={note.id} />
        <DeleteNoteButton
          noteId={note.id}
          confirming={confirming}
          onAskConfirm={onAskConfirm}
          onCancelConfirm={onCancelConfirm}
        />
      </div>
    </li>
  );
}
