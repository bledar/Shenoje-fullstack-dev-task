import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { queryKeys } from '../../lib/queryKeys.js';

// GET /api/notes/:id: one note with its full body and `is_owner`.
// Also used by the sidebar (with no id outside a note page) to pick the
// highlighted section.
export function useNote(noteId) {
  const { userId } = useAuth();
  return useQuery({
    queryKey: queryKeys.note(userId, noteId),
    queryFn: () => api.get(`/notes/${encodeURIComponent(noteId)}`).then((data) => data.note),
    enabled: Boolean(userId && noteId),
  });
}
