import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api.js';
import { queryKeys } from '../../lib/queryKeys.js';

// GET /api/users: everyone the user picker can switch to (no X-User-Id needed).
export function useUsers() {
  return useQuery({
    queryKey: queryKeys.users,
    queryFn: () => api.get('/users').then((data) => data.users),
    staleTime: Infinity,
  });
}
