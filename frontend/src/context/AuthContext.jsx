import { useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useLayoutEffect, useState } from 'react';
import { api } from '../lib/api.js';

// The "logged in" user (fake auth): which user the app acts as.
// - Stored here in React state; the id is persisted in localStorage so a
//   refresh keeps the same user.
// - The provider adds an axios interceptor that sends it as X-User-Id.
// - Switching user drops all cached user data, so every view reloads.

const STORAGE_KEY = 'shenime.userId';

function readStoredUserId() {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null; // storage blocked (e.g. some private modes)
  }
}

function storeUserId(userId) {
  try {
    if (userId) localStorage.setItem(STORAGE_KEY, String(userId));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Not saved; the app still works for this visit.
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [userId, setUserIdState] = useState(readStoredUserId);

  // Re-added whenever the user changes, so it always sends the current id.
  // A layout effect runs before any child's normal effect, so the header is
  // in place before the new user's queries are sent.
  useLayoutEffect(() => {
    const interceptor = api.interceptors.request.use((config) => {
      if (userId) config.headers['X-User-Id'] = String(userId);
      return config;
    });
    return () => api.interceptors.request.eject(interceptor);
  }, [userId]);

  const setUserId = (nextId) => {
    if (nextId === userId) return;
    // Another user's data must never show: drop every cached user query.
    queryClient.removeQueries({ queryKey: ['user'] });
    setUserIdState(nextId);
    storeUserId(nextId);
  };

  // No useMemo/useCallback: the React Compiler keeps `value` and `setUserId`
  // the same between renders until `userId` changes.
  return <AuthContext.Provider value={{ userId, setUserId }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
