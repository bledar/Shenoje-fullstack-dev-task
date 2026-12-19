import { useState } from 'react';
import NoteCard from './NoteCard.jsx';
import { EmptyState, ErrorState, LoadingState } from './states.jsx';

// Shared by "Shënimet e mia" and "Të ndara me mua": header with title search,
// then a grid of cards, or the loading / empty / error state.
// `query` is the TanStack Query result for the list.
export default function NotesListView({ title, query, emptyTitle, emptyText }) {
  const [search, setSearch] = useState('');
  const notes = query.data ?? [];
  const term = search.trim().toLocaleLowerCase('sq');
  const visible = notes.filter((n) => n.title.toLocaleLowerCase('sq').includes(term));

  return (
    <>
      <header className="flex flex-wrap items-center gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <h1 className="mr-auto text-lg font-semibold">{title}</h1>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Kërko sipas titullit…"
          aria-label="Kërko sipas titullit"
          className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none sm:w-64"
        />
      </header>

      <div className="flex-1 overflow-auto">
        {query.isPending && <LoadingState />}
        {query.isError && <ErrorState error={query.error} onRetry={query.refetch} />}
        {query.isSuccess && notes.length === 0 && <EmptyState title={emptyTitle}>{emptyText}</EmptyState>}
        {query.isSuccess && notes.length > 0 && visible.length === 0 && (
          <EmptyState title="Asnjë rezultat">Asnjë shënim nuk ka titull që përmban „{search.trim()}”.</EmptyState>
        )}
        {query.isSuccess && visible.length > 0 && (
          <div className="grid auto-rows-min gap-3 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
            {visible.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
