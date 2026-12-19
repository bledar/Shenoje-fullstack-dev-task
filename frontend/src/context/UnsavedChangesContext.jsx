import { createContext, useContext, useEffect, useRef } from 'react';

// Unsaved edits that aren't about navigation. useBlocker (TanStack Router)
// already guards links, back/forward and refresh, but switching user is not a
// navigation, so the user picker asks here instead:
// - a page with an editor registers a check: useRegisterUnsavedChanges(fn)
// - the picker calls hasUnsavedChanges() before switching

const UnsavedChangesContext = createContext(null);

export function UnsavedChangesProvider({ children }) {
  // The checks are callbacks read at the moment of the switch, not state:
  // typing in the editor doesn't re-render anything here.
  const checks = useRef(new Set());

  const value = {
    register: (check) => {
      checks.current.add(check);
      return () => checks.current.delete(check);
    },
    hasUnsavedChanges: () => [...checks.current].some((check) => check()),
  };

  return <UnsavedChangesContext.Provider value={value}>{children}</UnsavedChangesContext.Provider>;
}

function useUnsavedChangesContext() {
  const context = useContext(UnsavedChangesContext);
  if (!context) throw new Error('Unsaved changes hooks must be used inside <UnsavedChangesProvider>');
  return context;
}

// `hasChanges` is called when someone asks; it should read current state.
export function useRegisterUnsavedChanges(hasChanges) {
  const { register } = useUnsavedChangesContext();
  useEffect(() => register(hasChanges), [register, hasChanges]);
}

export function useHasUnsavedChanges() {
  return useUnsavedChangesContext().hasUnsavedChanges;
}
