import { useEffect, useState } from 'react';
import UnsavedChangesDialog from '../../components/UnsavedChangesDialog.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useHasUnsavedChanges } from '../../context/UnsavedChangesContext.jsx';
import { useUsers } from './useUsers.js';

// Fake login: picks which user the app acts as (stored in AuthContext).
// With unsaved edits in the editor, it asks before switching: the switch
// reloads everything as the new user, and the edits would be lost.
export default function UserPicker({ id }) {
  const { userId, setUserId } = useAuth();
  const users = useUsers();
  const hasUnsavedChanges = useHasUnsavedChanges();
  // The user the picker is waiting to switch to while the dialog is open.
  const [pendingUserId, setPendingUserId] = useState(null);

  // First visit, or a saved user that no longer exists: use the first user.
  useEffect(() => {
    const list = users.data;
    if (list?.length && !list.some((u) => u.id === userId)) setUserId(list[0].id);
  }, [users.data, userId, setUserId]);

  const onChange = (e) => {
    const nextId = Number(e.target.value);
    // The select is controlled by `userId`, so until the switch happens it
    // keeps showing the current user.
    if (hasUnsavedChanges()) setPendingUserId(nextId);
    else setUserId(nextId);
  };
  const switchAnyway = () => {
    setUserId(pendingUserId);
    setPendingUserId(null);
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs text-slate-500">
        Përdoruesi
      </label>
      {users.isError ? (
        <p className="text-xs text-red-600">{users.error.message}</p>
      ) : (
        <select
          id={id}
          value={userId ?? ''}
          onChange={onChange}
          disabled={users.isPending}
          className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-sm disabled:text-slate-400"
        >
          {users.isPending && <option value="">Duke u ngarkuar…</option>}
          {users.data?.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      )}
      {/* Only while asking: the picker is rendered twice (sidebar and mobile bar). */}
      {pendingUserId !== null && (
        <UnsavedChangesDialog
          open
          onStay={() => setPendingUserId(null)}
          onLeave={switchAnyway}
          text="Nëse ndryshoni përdoruesin tani, ndryshimet në këtë shënim do të humbasin."
          leaveLabel="Ndrysho pa ruajtur"
        />
      )}
    </div>
  );
}
