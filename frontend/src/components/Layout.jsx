import { Link, Outlet } from '@tanstack/react-router';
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

function NavItem({ item, className = '' }) {
  return (
    <Link
      to={item.to}
      className={`flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 ${className}`}
      activeProps={{ className: 'bg-brand-50 font-medium text-brand-700' }}
      inactiveProps={{ className: 'text-slate-600 hover:bg-slate-100' }}
    >
      <span>{item.label}</span>
      <span className="text-xs">{item.count ?? '…'}</span>
    </Link>
  );
}

export default function Layout() {
  const NAV = useNav();
  return (
    <div className="flex h-dvh overflow-hidden bg-white">
      {/* Desktop sidebar (md and up) */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-slate-50 md:flex">
        <div className="px-5 pt-5 pb-4 text-base font-semibold">Shënime Takimesh</div>
        <nav className="space-y-0.5 px-3 text-sm">
          {NAV.map((item) => (
            <NavItem key={item.to} item={item} />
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
          <nav className="flex gap-1 overflow-x-auto px-3 py-2 text-sm">
            {NAV.map((item) => (
              <NavItem key={item.to} item={item} className="shrink-0" />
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
