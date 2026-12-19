import axios from 'axios';

// What every failed request becomes: the API's own Albanian `message`
// (shown to the user as-is), the status, and per-field `errors` if any.
export class ApiError extends Error {
  constructor(message, { status = 0, code, errors } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors ?? {};
  }
}

const NETWORK_MESSAGE = 'Nuk mund të lidhemi me serverin. Kontrolloni lidhjen dhe provoni përsëri.';
const UNKNOWN_MESSAGE = 'Ndodhi një gabim i papritur. Provoni përsëri më vonë.';

// The X-User-Id header is added by AuthProvider (context/AuthContext.jsx),
// which owns the current user.
export const api = axios.create({ baseURL: '/api', timeout: 15000 });

// Unwrap successful responses to their body; turn every failure into ApiError.
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const { response } = error;
    if (!response) return Promise.reject(new ApiError(NETWORK_MESSAGE));

    // Our API always answers { success: false, message }. Anything else (e.g. the
    // dev proxy's HTML page when the backend is down) gets a general message.
    const body = response.data;
    const message = typeof body?.message === 'string' ? body.message : UNKNOWN_MESSAGE;
    return Promise.reject(new ApiError(message, { status: response.status, code: body?.code, errors: body?.errors }));
  },
);
