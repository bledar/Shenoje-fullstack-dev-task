import NotesListView from '../../components/NotesListView.jsx';
import { useNotes } from './useNotes.js';

// /notes: the user's own notes.
export default function NotesListPage() {
  const query = useNotes();
  return (
    <NotesListView
      title="Shënimet e mia"
      query={query}
      emptyTitle="Nuk keni asnjë shënim"
      emptyText="Shënimet nga takimet tuaja të regjistruara shfaqen këtu."
    />
  );
}
