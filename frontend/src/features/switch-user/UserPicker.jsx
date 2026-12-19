import { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useUsers } from './useUsers.js';

// Fake login: picks which user the app acts as (stored in AuthContext).
export default function UserPicker({ id }) {
  const { userId, setUserId } = useAuth();
  const users = useUsers();

  // First visit, or a saved user that no longer exists: use the first user.
  useEffect(() => {
    const list = users.data;
    if (list?.length && !list.some((u) => u.id === userId)) setUserId(list[0].id);
  }, [users.data, userId, setUserId]);

  const onChange = (e) => setUserId(Number(e.target.value));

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
    </div>
  );
}
