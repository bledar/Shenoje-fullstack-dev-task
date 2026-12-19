import { useToast } from '../../components/Toast.jsx';
import { useDeleteNote } from './useDeleteNote.js';

// "Fshi përgjithmonë": deleting forever takes a second click (Konfirmo fshirjen).
// The parent owns `confirming`, so only one row at a time asks to confirm.
export default function DeleteNoteButton({ noteId, confirming, onAskConfirm, onCancelConfirm }) {
  const toast = useToast();
  const deleteNote = useDeleteNote();

  if (!confirming) {
    return (
      <button type="button" onClick={onAskConfirm} className="rounded-md px-3 py-1 text-red-600 hover:bg-red-50">
        Fshi përgjithmonë
      </button>
    );
  }

  const onConfirm = () =>
    deleteNote.mutate(noteId, {
      onSuccess: (data) => toast.success(data.message),
      onError: (error) => {
        onCancelConfirm();
        toast.error('Shënimi nuk u fshi', error.message);
      },
    });

  return (
    <>
      <button type="button"
        onClick={onCancelConfirm}
        disabled={deleteNote.isPending}
        className="rounded-md px-3 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
      >
        Anulo
      </button>
      <button type="button"
        onClick={onConfirm}
        disabled={deleteNote.isPending}
        className="rounded-md bg-red-600 px-3 py-1 font-medium text-white hover:bg-red-700 disabled:opacity-50"
      >
        {deleteNote.isPending ? 'Duke e fshirë…' : 'Konfirmo fshirjen'}
      </button>
    </>
  );
}
