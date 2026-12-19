import { useToast } from '../../components/Toast.jsx';
import { useRestoreNote } from './useRestoreNote.js';

// "Rikthe": takes a note out of the trash.
export default function RestoreNoteButton({ noteId }) {
  const toast = useToast();
  const restoreNote = useRestoreNote();

  const onClick = () =>
    restoreNote.mutate(noteId, {
      onSuccess: (data) => toast.success(data.message),
      onError: (error) => toast.error('Shënimi nuk u rikthye', error.message),
    });

  return (
    <button type="button"
      onClick={onClick}
      disabled={restoreNote.isPending}
      className="rounded-md border border-slate-200 bg-white px-3 py-1 hover:bg-slate-50 disabled:opacity-50"
    >
      {restoreNote.isPending ? 'Duke e rikthyer…' : 'Rikthe'}
    </button>
  );
}
