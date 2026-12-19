import { formatNoteCount } from '../../../lib/format.js';
import DeleteSelectedButton from '../../delete-note/DeleteSelectedButton.jsx';
import RestoreSelectedButton from '../../restore-note/RestoreSelectedButton.jsx';

// Above the trash list: "select all", how many are selected, and the actions
// for the selection (each from its own feature).
export default function SelectionBar({ selectedIds, total, onToggleAll, onDone }) {
  const count = selectedIds.length;
  const all = count > 0 && count === total;

  return (
    <div className="flex min-h-12 flex-wrap items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2 text-sm sm:px-6">
      <label className="flex items-center gap-2 text-slate-600">
        <input
          type="checkbox"
          checked={all}
          // "Some selected" shows as a dash in the checkbox.
          ref={(el) => {
            if (el) el.indeterminate = count > 0 && !all;
          }}
          onChange={() => onToggleAll(!all)}
          className="size-4 accent-brand-600"
        />
        {count > 0 ? `${formatNoteCount(count)} të zgjedhura` : 'Zgjidh të gjitha'}
      </label>
      {count > 0 && (
        <div className="ml-auto flex flex-wrap gap-2">
          <RestoreSelectedButton noteIds={selectedIds} onDone={onDone} />
          <DeleteSelectedButton key={selectedIds.join(',')} noteIds={selectedIds} onDone={onDone} />
        </div>
      )}
    </div>
  );
}
