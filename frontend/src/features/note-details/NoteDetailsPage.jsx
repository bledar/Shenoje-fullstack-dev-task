import { Link, useParams } from '@tanstack/react-router';
import { ErrorState, LoadingState } from '../../components/states.jsx';
import EditNoteForm from '../edit-note/EditNoteForm.jsx';
import SharedNoteView from './components/SharedNoteView.jsx';
import { useNote } from './useNote.js';

// /notes/$noteId: the owner gets the editor, a shared reader the read-only view.
export default function NoteDetailsPage() {
  const { noteId } = useParams({ from: '/notes/$noteId' });
  const query = useNote(noteId);

  if (query.isPending) return <LoadingState rows={5} />;
  if (query.isError) {
    return (
      <ErrorState title="Shënimi nuk mund të hapet" error={query.error} onRetry={query.refetch}>
        <Link to="/notes" className="text-brand-700 hover:underline">
          ← Kthehu te shënimet e mia
        </Link>
      </ErrorState>
    );
  }

  const note = query.data;
  // key: a fresh editor when moving to another note
  return note.is_owner ? <EditNoteForm key={note.id} note={note} /> : <SharedNoteView note={note} />;
}
