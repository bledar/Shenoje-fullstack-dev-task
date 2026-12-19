import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { queryKeys } from '../../lib/queryKeys.js';

// GET /api/notes/shared: notes others shared with the user.
export function useSharedNotes() {
  const { userId } = useAuth();
  return useQuery({
    queryKey: queryKeys.sharedNotes(userId),
    queryFn: () => api.get('/notes/shared').then((data) => data.notes),
    enabled: Boolean(userId),
  });
}
