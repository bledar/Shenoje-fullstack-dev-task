import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { queryKeys } from '../../lib/queryKeys.js';
import { settleEach } from '../../lib/settleEach.js';

// Deletes several trashed notes forever: DELETE /api/trash/:id for each, in
// parallel. Returns { doneIds, failures } instead of throwing (see useRestoreNotes).
export function useDeleteNotes() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (noteIds) => settleEach(noteIds, (id) => api.delete(`/trash/${id}`)),
    onSettled: (result) => {
      for (const id of result?.doneIds ?? []) {
        queryClient.removeQueries({ queryKey: queryKeys.note(userId, String(id)) });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.trash(userId) });
    },
  });
}
