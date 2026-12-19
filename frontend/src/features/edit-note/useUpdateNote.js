import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { queryKeys } from '../../lib/queryKeys.js';

// PATCH /api/notes/:id with { title?, body? }. The API answers with the saved
// note, which replaces the cached one; the list is refreshed for the new title.
export function useUpdateNote(noteId) {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes) => api.patch(`/notes/${noteId}`, changes).then((data) => data.note),
    onSuccess: (note) => {
      queryClient.setQueryData(queryKeys.note(userId, String(noteId)), note);
      queryClient.invalidateQueries({ queryKey: queryKeys.notes(userId) });
    },
  });
}
