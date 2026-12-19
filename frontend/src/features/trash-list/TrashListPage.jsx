import { useState } from 'react';
import { EmptyState, ErrorState, LoadingState } from '../../components/states.jsx';
import TrashRow from './components/TrashRow.jsx';
import { useTrash } from './useTrash.js';

// /trash: the user's trashed notes with Rikthe and Fshi përgjithmonë.
export default function TrashListPage() {
  const query = useTrash();
  const notes = query.data ?? [];
  // Only one row at a time asks for confirmation.
  const [confirmingId, setConfirmingId] = useState(null);

  return (
    <>
      <header className="border-b border-slate-200 px-4 py-4 sm:px-6">
        <h1 className="text-lg font-semibold">Koshi</h1>
        <p className="text-sm text-slate-500">
          Shënimet në kosh nuk shihen nga askush, as nga ata me të cilët i keni ndarë.
        </p>
      </header>
      <div className="flex-1 overflow-auto">
        {query.isPending && <LoadingState />}
        {query.isError && <ErrorState error={query.error} onRetry={query.refetch} />}
        {query.isSuccess && notes.length === 0 && (
          <EmptyState title="Koshi është bosh">Shënimet që hidhni në kosh shfaqen këtu.</EmptyState>
        )}
        {query.isSuccess && notes.length > 0 && (
          <ul className="divide-y divide-slate-100 text-sm">
            {notes.map((note) => (
              <TrashRow
                key={note.id}
                note={note}
                confirming={confirmingId === note.id}
                onAskConfirm={() => setConfirmingId(note.id)}
                onCancelConfirm={() => setConfirmingId(null)}
              />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
