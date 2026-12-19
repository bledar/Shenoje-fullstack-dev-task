import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { queryKeys } from '../../lib/queryKeys.js';
import { settleEach } from '../../lib/settleEach.js';

// Restores several notes: POST /api/trash/:id/restore for each, in parallel.
// Never throws for a single failed note: returns { doneIds, failures } so the
// UI can report "2 restored, 1 failed" and keep the failed ones selected.
export function useRestoreNotes() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (noteIds) => settleEach(noteIds, (id) => api.post(`/trash/${id}/restore`)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.forUser(userId) }),
  });
}
