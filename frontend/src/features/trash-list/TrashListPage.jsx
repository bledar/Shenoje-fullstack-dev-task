import { useState } from 'react';
import { EmptyState, ErrorState, LoadingState } from '../../components/states.jsx';
import SelectionBar from './components/SelectionBar.jsx';
import TrashRow from './components/TrashRow.jsx';
import { useTrash } from './useTrash.js';

// /trash: the user's trashed notes with Rikthe and Fshi përgjithmonë, one at a
// time or for several selected notes together.
export default function TrashListPage() {
  const query = useTrash();
  const notes = query.data ?? [];
  // Only one row at a time asks for confirmation.
  const [confirmingId, setConfirmingId] = useState(null);
  const [checkedIds, setCheckedIds] = useState([]);

  // Only ids still in the trash count: a note restored or deleted one by one
  // (or by a refresh) drops out of the selection on its own.
  const selectedIds = checkedIds.filter((id) => notes.some((n) => n.id === id));

  const toggle = (id) =>
    setCheckedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  const toggleAll = (selectAll) => setCheckedIds(selectAll ? notes.map((n) => n.id) : []);
  // After a bulk action, unselect what worked; failed notes stay selected.
  const unselect = (doneIds) => setCheckedIds((ids) => ids.filter((id) => !doneIds.includes(id)));

  return (
    <>
      <header className="border-b border-slate-200 px-4 py-4 sm:px-6">
        <h1 className="text-lg font-semibold">Koshi</h1>
        <p className="text-sm text-slate-500">
          Shënimet në kosh nuk shihen nga askush, as nga ata me të cilët i keni ndarë.
        </p>
      </header>
      {query.isSuccess && notes.length > 0 && (
        <SelectionBar selectedIds={selectedIds} total={notes.length} onToggleAll={toggleAll} onDone={unselect} />
      )}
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
                selected={selectedIds.includes(note.id)}
                onToggleSelected={() => toggle(note.id)}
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
