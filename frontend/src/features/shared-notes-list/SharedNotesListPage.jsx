import NotesListView from '../../components/NotesListView.jsx';
import { useSharedNotes } from './useSharedNotes.js';

// /shared: notes others shared with the user (read-only).
export default function SharedNotesListPage() {
  const query = useSharedNotes();
  return (
    <NotesListView
      title="Të ndara me mua"
      query={query}
      emptyTitle="Askush nuk ka ndarë shënime me ju"
      emptyText="Kur dikush ndan një shënim me ju, ai shfaqet këtu."
    />
  );
}
