import { AxiosError } from 'axios';
import { api } from '../lib/api.js';

// A small in-memory copy of the backend, plugged in under the real axios
// instance (as its adapter). The app's own interceptors still run: the
// X-User-Id header from AuthProvider, and the error → ApiError conversion.
//
// It follows the API's rules (owner vs shared, trash hidden everywhere,
// 403 vs 404) closely enough for the UI flows; the real rules are tested
// against Postgres in backend/test.
//
//   const server = fakeServer();
//   server.requests            every request: { method, url, userId, body }
//   server.override('PATCH /notes/2', [400, { success: false, message: '…' }])

const USERS = [
  { id: 1, name: 'Arta Krasniqi' },
  { id: 2, name: 'Besnik Hoxha' },
  { id: 5, name: 'Fatjona Gashi' },
];

const NOTES = [
  { id: 1, owner_id: 1, title: 'Takimi javor i produktit', body: '# Axhenda\n\n- **Lansimi** në janar' },
  { id: 2, owner_id: 1, title: 'Retro e sprintit', body: 'Çfarë shkoi mirë.' },
  { id: 3, owner_id: 2, title: 'Plani i marketingut', body: '## Buxheti\n\nTë ndahet me ekipin.' },
  { id: 4, owner_id: 2, title: 'Buxheti 2027', body: 'Vetëm për Besnikun.' },
  { id: 5, owner_id: 1, title: 'Takim i vjetër', body: 'Në kosh.' },
  { id: 6, owner_id: 1, title: 'Draft i hedhur', body: 'Edhe ky në kosh.' },
].map((n, i) => ({
  ...n,
  meeting_at: `2026-11-${String(20 - i).padStart(2, '0')}T09:00:00.000Z`,
  duration_sec: 1800,
  created_at: '2026-11-01T09:00:00.000Z',
  updated_at: '2026-11-01T09:00:00.000Z',
}));

// note id -> users it is shared with
const SHARES = { 1: [5], 3: [1, 5] };
const TRASHED = [5, 6];

const fail = (status, message, extra = {}) => [status, { success: false, message, ...extra }];
const notFound = () => fail(404, 'Shënimi nuk u gjet.');

export function fakeServer() {
  const notes = structuredClone(NOTES);
  const shares = structuredClone(SHARES);
  let trash = TRASHED.map((id, i) => ({ id, trashed_at: `2026-12-1${i}T10:00:00.000Z` }));
  const overrides = new Map();
  const requests = [];

  const isTrashed = (id) => trash.some((t) => t.id === id);
  const sharedWith = (id) => shares[id] ?? [];
  const listItem = ({ body, owner_id, created_at, ...note }) => ({ ...note, excerpt: body.slice(0, 160) });
  const userName = (id) => USERS.find((u) => u.id === id)?.name;

  const routes = [
    ['GET', /^\/users$/, () => [200, { success: true, users: USERS }]],
    [
      'GET',
      /^\/notes$/,
      (user) => {
        const own = notes.filter((n) => n.owner_id === user && !isTrashed(n.id));
        return [200, { success: true, notes: own.map((n) => ({ ...listItem(n), share_count: sharedWith(n.id).length })) }];
      },
    ],
    [
      'GET',
      /^\/notes\/shared$/,
      (user) => {
        const list = notes.filter((n) => sharedWith(n.id).includes(user) && !isTrashed(n.id));
        return [200, { success: true, notes: list.map((n) => ({ ...listItem(n), owner_name: userName(n.owner_id) })) }];
      },
    ],
    [
      'GET',
      /^\/notes\/(\d+)$/,
      (user, id) => {
        const note = notes.find((n) => n.id === id);
        if (!note || isTrashed(id) || (note.owner_id !== user && !sharedWith(id).includes(user))) return notFound();
        const isOwner = note.owner_id === user;
        return [200, { success: true, note: { ...note, is_owner: isOwner, owner_name: userName(note.owner_id) } }];
      },
    ],
    [
      'PATCH',
      /^\/notes\/(\d+)$/,
      (user, id, body) => {
        const note = notes.find((n) => n.id === id);
        if (!note || isTrashed(id) || (note.owner_id !== user && !sharedWith(id).includes(user))) return notFound();
        if (note.owner_id !== user) return fail(403, 'Nuk mund ta ndryshoni një shënim të ndarë me ju.');
        Object.assign(note, { ...body, title: body.title?.trim() ?? note.title, updated_at: new Date().toISOString() });
        return [200, { success: true, message: 'Shënimi u ruajt.', note: { ...note, is_owner: true } }];
      },
    ],
    [
      'DELETE',
      /^\/notes\/(\d+)$/,
      (user, id) => {
        const note = notes.find((n) => n.id === id);
        if (!note || isTrashed(id) || note.owner_id !== user) return notFound();
        trash.unshift({ id, trashed_at: new Date().toISOString() });
        return [200, { success: true, message: 'Shënimi u hodh në kosh.' }];
      },
    ],
    [
      'GET',
      /^\/trash$/,
      (user) => {
        const list = trash
          .map((t) => ({ t, note: notes.find((n) => n.id === t.id) }))
          .filter(({ note }) => note.owner_id === user)
          .map(({ t, note }) => ({ ...listItem(note), trashed_at: t.trashed_at }));
        return [200, { success: true, notes: list }];
      },
    ],
    [
      'POST',
      /^\/trash\/(\d+)\/restore$/,
      (user, id) => {
        const note = notes.find((n) => n.id === id);
        if (!note || !isTrashed(id) || note.owner_id !== user) return fail(404, 'Shënimi nuk u gjet në kosh.');
        trash = trash.filter((t) => t.id !== id);
        return [200, { success: true, message: 'Shënimi u rikthye.' }];
      },
    ],
    [
      'DELETE',
      /^\/trash\/(\d+)$/,
      (user, id) => {
        const index = notes.findIndex((n) => n.id === id);
        if (index === -1 || !isTrashed(id) || notes[index].owner_id !== user) return fail(404, 'Shënimi nuk u gjet në kosh.');
        notes.splice(index, 1);
        trash = trash.filter((t) => t.id !== id);
        return [200, { success: true, message: 'Shënimi u fshi përgjithmonë.' }];
      },
    ],
  ];

  function handle(method, url, user, body) {
    const override = overrides.get(`${method} ${url}`);
    if (override) return typeof override === 'function' ? override(body) : override;
    if (url !== '/users' && !USERS.some((u) => u.id === user)) return fail(401, 'Zgjidhni një përdorues për të vazhduar.');
    for (const [m, pattern, handler] of routes) {
      const match = method === m && url.match(pattern);
      if (match) return handler(user, match[1] && Number(match[1]), body);
    }
    return fail(404, 'Kjo faqe e API-së nuk ekziston.');
  }

  api.defaults.adapter = async (config) => {
    const method = config.method.toUpperCase();
    const userId = Number(config.headers['X-User-Id']) || null;
    const body = config.data ? JSON.parse(config.data) : undefined;
    requests.push({ method, url: config.url, userId, body });

    const result = handle(method, config.url, userId, body);
    if (result === 'network') throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config, {});
    const [status, data] = result;
    const response = { data, status, statusText: String(status), headers: {}, config, request: {} };
    if (status < 400) return response;
    throw new AxiosError(`Request failed with status code ${status}`, AxiosError.ERR_BAD_REQUEST, config, {}, response);
  };

  return {
    requests,
    /** Answer `METHOD /url` with [status, body], 'network', or (body) => either. */
    override: (key, result) => overrides.set(key, result),
  };
}
