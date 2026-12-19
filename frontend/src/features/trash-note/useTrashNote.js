import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { queryKeys } from '../../lib/queryKeys.js';

// DELETE /api/notes/:id: moves the note to the trash.
export function useTrashNote() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (noteId) => api.delete(`/notes/${noteId}`),
    onSuccess: (_data, noteId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notes(userId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.trash(userId) });
      // Mark the open note stale without refetching it: the page navigates away,
      // and refetching now would briefly show "not found".
      queryClient.invalidateQueries({ queryKey: queryKeys.note(userId, String(noteId)), refetchType: 'none' });
    },
  });
}
