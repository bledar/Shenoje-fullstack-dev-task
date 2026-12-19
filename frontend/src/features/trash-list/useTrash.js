import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { queryKeys } from '../../lib/queryKeys.js';

// GET /api/trash: the user's trashed notes, most recently trashed first.
export function useTrash() {
  const { userId } = useAuth();
  return useQuery({
    queryKey: queryKeys.trash(userId),
    queryFn: () => api.get('/trash').then((data) => data.notes),
    enabled: Boolean(userId),
  });
}
