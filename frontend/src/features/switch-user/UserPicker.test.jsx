import { screen, waitFor, within } from '@testing-library/react';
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

  describe('while editing a note', () => {
    const openDialog = () => document.querySelector('dialog[open]');

    test('asks first: Qëndro keeps the user and the edits, Ndrysho pa ruajtur switches', async () => {
      const server = fakeServer();
      const { user } = await renderApp('/notes/2', { userId: 1 });
      const title = await page().findByDisplayValue('Retro e sprintit');
      await user.type(title, ' (draft)');

      await user.selectOptions(picker(), 'Fatjona Gashi');
      await waitFor(() => expect(openDialog()).not.toBeNull());
      expect(openDialog()).toHaveAccessibleName('Keni ndryshime të paruajtura');
      expect(openDialog()).toHaveAccessibleDescription(/Nëse ndryshoni përdoruesin tani/);
      expect(picker()).toHaveValue('1'); // not switched yet

      const before = server.requests.length;
      await user.click(within(openDialog()).getByRole('button', { name: 'Qëndro' }));
      await waitFor(() => expect(openDialog()).toBeNull());
      expect(picker()).toHaveValue('1');
      expect(page().getByRole('textbox', { name: 'Titulli' })).toHaveValue('Retro e sprintit (draft)');
      expect(server.requests.slice(before).some((r) => r.userId === 5)).toBe(false);
      expect(localStorage.getItem('shenime.userId')).toBe('1');

      await user.selectOptions(picker(), 'Fatjona Gashi');
      await waitFor(() => expect(openDialog()).not.toBeNull());
      await user.click(within(openDialog()).getByRole('button', { name: 'Ndrysho pa ruajtur' }));

      await waitFor(() => expect(picker()).toHaveValue('5'));
      expect(localStorage.getItem('shenime.userId')).toBe('5');
      // Arta's note isn't visible to Fatjona.
      expect(await page().findByText('Shënimi nuk u gjet.')).toBeInTheDocument();
    });

    test("doesn't ask when nothing changed, or after saving", async () => {
      fakeServer();
      const { user } = await renderApp('/notes/2', { userId: 1 });
      const title = await page().findByDisplayValue('Retro e sprintit');
      await user.type(title, '!');
      await user.click(page().getByRole('button', { name: 'Ruaj' }));
      await screen.findByText('Shënimi u ruajt.');

      await user.selectOptions(picker(), 'Fatjona Gashi');

      await waitFor(() => expect(picker()).toHaveValue('5'));
      expect(openDialog()).toBeNull();
    });
  });
});
