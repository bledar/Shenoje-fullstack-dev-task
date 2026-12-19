import { screen, waitFor } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { fakeServer } from '../../test/fakeServer.js';
import { page, renderApp } from '../../test/renderApp.jsx';

// The picker is rendered twice in jsdom (desktop sidebar + mobile bar).
const picker = () => screen.getAllByLabelText('Përdoruesi')[0];

describe('user picker', () => {
  test('every API request carries the chosen user as X-User-Id', async () => {
    const server = fakeServer();
    await renderApp('/notes', { userId: 1 });
    await page().findByText('Takimi javor i produktit');

    const userRequests = server.requests.filter((r) => r.url !== '/users');
    expect(userRequests.length).toBeGreaterThan(0);
    expect(userRequests.every((r) => r.userId === 1)).toBe(true);
  });

  test("switching user reloads everything as that user and remembers the choice", async () => {
    const server = fakeServer();
    const { user } = await renderApp('/notes', { userId: 1 });
    await page().findByText('Takimi javor i produktit');
    await waitFor(() => expect(picker()).toHaveValue('1'));

    const before = server.requests.length;
    await user.selectOptions(picker(), 'Fatjona Gashi');

    // Fatjona owns no notes: Arta's must be gone, not just hidden.
    expect(await page().findByText('Nuk keni asnjë shënim')).toBeInTheDocument();
    expect(page().queryByText('Takimi javor i produktit')).not.toBeInTheDocument();
    const after = server.requests.slice(before);
    expect(after.map((r) => r.url)).toEqual(expect.arrayContaining(['/notes', '/notes/shared', '/trash']));
    expect(after.every((r) => r.userId === 5)).toBe(true);
    expect(localStorage.getItem('shenime.userId')).toBe('5');
  });

  test('a first visit (or a saved user that no longer exists) starts as the first user', async () => {
    fakeServer();
    await renderApp('/notes', { userId: 999 });

    expect(await page().findByText('Takimi javor i produktit')).toBeInTheDocument();
    expect(picker()).toHaveValue('1');
    expect(localStorage.getItem('shenime.userId')).toBe('1');
  });
});
