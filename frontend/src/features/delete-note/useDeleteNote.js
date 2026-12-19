import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { queryKeys } from '../../lib/queryKeys.js';

// DELETE /api/trash/:id: deletes a trashed note forever.
export function useDeleteNote() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (noteId) => api.delete(`/trash/${noteId}`),
    onSuccess: (_data, noteId) => {
      queryClient.removeQueries({ queryKey: queryKeys.note(userId, String(noteId)) });
      queryClient.invalidateQueries({ queryKey: queryKeys.trash(userId) });
    },
  });
}
