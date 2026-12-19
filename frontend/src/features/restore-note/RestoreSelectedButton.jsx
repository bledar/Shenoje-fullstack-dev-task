import { useToast } from '../../components/Toast.jsx';
import { formatNoteCount } from '../../lib/format.js';
import { useRestoreNotes } from './useRestoreNotes.js';

const restored = (n) => (n === 1 ? 'u rikthye' : 'u rikthyen');

// "Rikthe të zgjedhurat": restores every selected note. Notes that fail stay
// selected; the toast shows the API's message for the first failure.
export default function RestoreSelectedButton({ noteIds, onDone }) {
  const toast = useToast();
  const restoreNotes = useRestoreNotes();

  const onClick = () =>
    restoreNotes.mutate(noteIds, {
      onSuccess: ({ doneIds, failures }) => {
        if (doneIds.length) toast.success(`${formatNoteCount(doneIds.length)} ${restored(doneIds.length)}.`);
        if (failures.length) {
          toast.error(`${formatNoteCount(failures.length)} nuk ${restored(failures.length)}`, failures[0].error.message);
        }
        onDone(doneIds);
      },
    });

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={restoreNotes.isPending}
      className="rounded-md border border-slate-200 bg-white px-3 py-1 hover:bg-slate-50 disabled:opacity-50"
    >
      {restoreNotes.isPending ? 'Duke i rikthyer…' : 'Rikthe të zgjedhurat'}
    </button>
  );
}
