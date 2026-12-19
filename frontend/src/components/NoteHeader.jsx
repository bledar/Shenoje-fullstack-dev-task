import { Link } from '@tanstack/react-router';

// Top bar of the note page: a back link and, for the owner, the actions.
export default function NoteHeader({ backTo, backLabel, children }) {
  return (
    <header className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 text-sm sm:px-5">
      {/* exact: a back link is never "the current page" (the router would mark /notes as current on /notes/3) */}
      <Link to={backTo} activeOptions={{ exact: true }} className="text-slate-500 hover:text-slate-800">
        ← {backLabel}
      </Link>
      {children && <div className="ml-auto flex gap-2">{children}</div>}
    </header>
  );
}
