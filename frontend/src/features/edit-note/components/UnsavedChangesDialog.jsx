import { useEffect, useRef } from 'react';

// Shown when the user tries to leave the editor with unsaved changes.
// A native <dialog> opened with showModal() traps focus and closes on Esc;
// Esc counts as "Qëndro" (stay).
export default function UnsavedChangesDialog({ open, onStay, onLeave }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onStay();
      }}
      aria-labelledby="unsaved-title"
      aria-describedby="unsaved-text"
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-white p-5 shadow-lg ring-1 ring-slate-300 backdrop:bg-slate-900/40"
    >
      <h2 id="unsaved-title" className="font-semibold">
        Keni ndryshime të paruajtura
      </h2>
      <p id="unsaved-text" className="mt-1 text-sm text-slate-600">
        Nëse largoheni tani, ndryshimet në këtë shënim do të humbasin.
      </p>
      <div className="mt-4 flex justify-end gap-2 text-sm">
        <button
          type="button"
          onClick={onLeave}
          className="rounded-lg px-3 py-1.5 text-red-600 hover:bg-red-50"
        >
          Largohu pa ruajtur
        </button>
        {/* autoFocus: Enter keeps the user's work by default */}
        <button
          type="button"
          autoFocus
          onClick={onStay}
          className="rounded-lg bg-brand-600 px-3 py-1.5 font-medium text-white hover:bg-brand-700"
        >
          Qëndro
        </button>
      </div>
    </dialog>
  );
}
