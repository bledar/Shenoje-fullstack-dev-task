import { AxiosError } from 'axios';
import { describe, expect, test } from 'vitest';
import { api, ApiError } from './api.js';

// Answers every request with `status` and `data` (or a network failure).
function respond(status, data) {
  api.defaults.adapter = async (config) => {
    if (status === 'network') throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config, {});
    const response = { data, status, statusText: '', headers: {}, config, request: {} };
    if (status < 400) return response;
    throw new AxiosError('failed', AxiosError.ERR_BAD_REQUEST, config, {}, response);
  };
}

describe('api client', () => {
  test('a success resolves to the response body', async () => {
    respond(200, { success: true, notes: [] });
    await expect(api.get('/notes')).resolves.toEqual({ success: true, notes: [] });
  });

  test("an API error becomes an ApiError with the API's own message, status, code and field errors", async () => {
    respond(400, {
      success: false,
      message: 'Titulli nuk mund të jetë bosh.',
      code: 'VALIDATION_ERROR',
      errors: { title: 'Titulli nuk mund të jetë bosh.' },
    });
    const error = await api.patch('/notes/1', { title: ' ' }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      message: 'Titulli nuk mund të jetë bosh.',
      status: 400,
      code: 'VALIDATION_ERROR',
      errors: { title: 'Titulli nuk mund të jetë bosh.' },
    });
  });

  test('a network failure gets an Albanian message about the connection', async () => {
    respond('network');
    const error = await api.get('/notes').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(0);
    expect(error.message).toMatch(/Nuk mund të lidhemi me serverin/);
  });

  test("a response that isn't our JSON (e.g. the dev proxy's HTML page) gets a general message", async () => {
    respond(502, '<html>Bad Gateway</html>');
    const error = await api.get('/notes').catch((e) => e);
    expect(error).toMatchObject({ status: 502, message: 'Ndodhi një gabim i papritur. Provoni përsëri më vonë.' });
  });
});
