import { createContext, useContext, useState } from 'react';

// Toasts for API results: errors show the API's own `message`.
// Usage: const toast = useToast(); toast.error('Shënimi nuk u ruajt', message);

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = (id) => setToasts((all) => all.filter((t) => t.id !== id));

  const show = (kind, title, message) => {
    const id = crypto.randomUUID();
    setToasts((all) => [...all, { id, kind, title, message }]);
    setTimeout(() => dismiss(id), kind === 'error' ? 6000 : 3000);
  };

  // No useMemo/useCallback: the React Compiler keeps this object the same
  // between renders (it only uses the state setter), so consumers do not
  // re-render when a toast appears.
  const api = {
    success: (title, message) => show('success', title, message),
    error: (title, message) => show('error', title, message),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-lg"
          >
            <span
              className={`mt-1.5 size-2 shrink-0 rounded-full ${t.kind === 'error' ? 'bg-red-400' : 'bg-emerald-400'}`}
            />
            <div className="mr-auto min-w-0">
              <p className="font-medium">{t.title}</p>
              {t.message && <p className="text-slate-300">{t.message}</p>}
            </div>
            <button type="button" onClick={() => dismiss(t.id)} className="text-slate-400 hover:text-white" aria-label="Mbyll">
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
