import { Link, Outlet, useLocation, useMatch } from '@tanstack/react-router';
import { useNote } from '../features/note-details/useNote.js';
import { useNotes } from '../features/notes-list/useNotes.js';
import { useSharedNotes } from '../features/shared-notes-list/useSharedNotes.js';
import UserPicker from '../features/switch-user/UserPicker.jsx';
import { useTrash } from '../features/trash-list/useTrash.js';

// The counts reuse the lists' queries (same cache), so they update whenever a
// list is refreshed after an edit, trash, restore or delete.
function useNav() {
  const notes = useNotes();
  const shared = useSharedNotes();
  const trash = useTrash();
  return [
    { to: '/notes', label: 'Shënimet e mia', count: notes.data?.length },
    { to: '/shared', label: 'Të ndara me mua', count: shared.data?.length },
    { to: '/trash', label: 'Koshi', count: trash.data?.length },
  ];
}

// Which section to highlight. A note page (/notes/$noteId) belongs to
// "Shënimet e mia" for its owner and to "Të ndara me mua" for someone it is
// shared with; only the note's `is_owner` can tell. It comes from the same
// cached query as the note page, so this adds no request. Until the note has
// loaded (or if it can't be opened), nothing is highlighted rather than the
// wrong section.
function useCurrentSection() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const noteMatch = useMatch({ from: '/notes/$noteId', shouldThrow: false });
  const note = useNote(noteMatch?.params.noteId);

  if (noteMatch) {
    if (!note.data) return null;
    return note.data.is_owner ? '/notes' : '/shared';
  }
  return pathname;
}

function NavItem({ item, active, className = '' }) {
  return (
    <Link
      to={item.to}
      // exact: the router alone would also mark "/notes" active on /notes/3.
      activeOptions={{ exact: true }}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center justify-between gap-2 rounded-md py-1.5 ${
        active ? 'bg-brand-50 font-medium text-brand-700' : 'text-slate-600 hover:bg-slate-100'
      } ${className}`}
    >
      <span>{item.label}</span>
      <span className="text-xs">{item.count ?? '…'}</span>
    </Link>
  );
}

export default function Layout() {
  const NAV = useNav();
  const section = useCurrentSection();
  return (
    <div className="flex h-dvh overflow-hidden bg-white">
      {/* Desktop sidebar (md and up) */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-slate-50 md:flex">
        <div className="px-5 pt-5 pb-4 text-base font-semibold">Shënime Takimesh</div>
        <nav className="space-y-0.5 px-3 text-sm">
          {NAV.map((item) => (
            <NavItem key={item.to} item={item} active={item.to === section} className="px-2.5" />
          ))}
        </nav>
        <div className="mt-auto border-t border-slate-200 p-3">
          <UserPicker id="user-picker" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar (below md): title, user picker and the three sections as tabs */}
        <div className="border-b border-slate-200 bg-slate-50 md:hidden">
          <div className="flex items-end gap-3 px-4 pt-3">
            <span className="mr-auto pb-1.5 text-base font-semibold">Shënime Takimesh</span>
            <div className="w-40">
              <UserPicker id="user-picker-mobile" />
            </div>
          </div>
          {/* The three tabs fit a 375 px screen; narrower ones scroll sideways. */}
          <nav className="flex gap-1 overflow-x-auto px-2 py-2 text-sm">
            {NAV.map((item) => (
              <NavItem key={item.to} item={item} active={item.to === section} className="shrink-0 px-2" />
            ))}
          </nav>
        </div>

        <main className="flex min-h-0 flex-1 flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
