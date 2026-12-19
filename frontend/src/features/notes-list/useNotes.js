import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { queryKeys } from '../../lib/queryKeys.js';

// GET /api/notes: the user's own notes (not in the trash).
export function useNotes() {
  const { userId } = useAuth();
  return useQuery({
    queryKey: queryKeys.notes(userId),
    queryFn: () => api.get('/notes').then((data) => data.notes),
    enabled: Boolean(userId),
  });
}
