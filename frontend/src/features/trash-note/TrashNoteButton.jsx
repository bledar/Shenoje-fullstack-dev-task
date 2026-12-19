import { useNavigate } from '@tanstack/react-router';
import { useToast } from '../../components/Toast.jsx';
import { useTrashNote } from './useTrashNote.js';

// "Hidhe në kosh": moves the owner's note to the trash, then back to the list.
export default function TrashNoteButton({ noteId }) {
  const toast = useToast();
  const navigate = useNavigate();
  const trashNote = useTrashNote();

  const onClick = () =>
    trashNote.mutate(noteId, {
      onSuccess: (data) => {
        navigate({ to: '/notes' });
        toast.success(data.message);
      },
      onError: (error) => toast.error('Shënimi nuk u hodh në kosh', error.message),
    });

  return (
    <button type="button"
      onClick={onClick}
      disabled={trashNote.isPending}
      className="rounded-lg px-3 py-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
    >
      {trashNote.isPending ? 'Duke e hedhur…' : 'Hidhe në kosh'}
    </button>
  );
}
