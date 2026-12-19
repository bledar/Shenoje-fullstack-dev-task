import { useState } from 'react';
import { useToast } from '../../components/Toast.jsx';
import { formatNoteCount } from '../../lib/format.js';
import { useDeleteNotes } from './useDeleteNotes.js';

const deleted = (n) => (n === 1 ? 'u fshi' : 'u fshinë');

// "Fshi të zgjedhurat": deletes every selected note forever, after a second
// click that names how many. The parent re-mounts it (key) when the selection
// changes, so a confirmation never applies to a different set of notes.
export default function DeleteSelectedButton({ noteIds, onDone }) {
  const toast = useToast();
  const deleteNotes = useDeleteNotes();
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-md px-3 py-1 text-red-600 hover:bg-red-50"
      >
        Fshi të zgjedhurat
      </button>
    );
  }

  const onConfirm = () =>
    deleteNotes.mutate(noteIds, {
      onSuccess: ({ doneIds, failures }) => {
        if (doneIds.length) toast.success(`${formatNoteCount(doneIds.length)} ${deleted(doneIds.length)} përgjithmonë.`);
        if (failures.length) {
          toast.error(`${formatNoteCount(failures.length)} nuk ${deleted(failures.length)}`, failures[0].error.message);
        }
        setConfirming(false);
        onDone(doneIds);
      },
    });

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        disabled={deleteNotes.isPending}
        className="rounded-md px-3 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
      >
        Anulo
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={deleteNotes.isPending}
        className="rounded-md bg-red-600 px-3 py-1 font-medium text-white hover:bg-red-700 disabled:opacity-50"
      >
        {deleteNotes.isPending ? 'Duke i fshirë…' : `Konfirmo fshirjen (${noteIds.length})`}
      </button>
    </>
  );
}
