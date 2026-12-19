// Every key starts with the user id, so each user has their own cache:
// switching user shows that user's data, never the previous user's.
// Invalidating `forUser(id)` refreshes everything for that user.
export const queryKeys = {
  users: ['users'],
  forUser: (userId) => ['user', userId],
  notes: (userId) => ['user', userId, 'notes'],
  sharedNotes: (userId) => ['user', userId, 'shared'],
  note: (userId, noteId) => ['user', userId, 'note', noteId],
  trash: (userId) => ['user', userId, 'trash'],
};
