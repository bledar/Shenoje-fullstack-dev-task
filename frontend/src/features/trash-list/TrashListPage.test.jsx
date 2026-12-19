import { screen, within } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { fakeServer } from '../../test/fakeServer.js';
import { page, renderApp } from '../../test/renderApp.jsx';

const row = (title) => within(page().getByText(title).closest('li'));
const mutations = (server) => server.requests.filter((r) => r.method !== 'GET');

describe('Koshi (/trash)', () => {
  test('lists the trashed notes, most recently trashed first', async () => {
    fakeServer();
    await renderApp('/trash');

    await page().findByText('Draft i hedhur');
    const titles = page().getAllByRole('listitem').map((li) => li.querySelector('p').textContent);
    expect(titles).toEqual(['Takim i vjetër', 'Draft i hedhur']);
  });

  test('Rikthe takes the note out of the trash', async () => {
    const server = fakeServer();
    const { user } = await renderApp('/trash');
    await page().findByText('Takim i vjetër');

    await user.click(row('Takim i vjetër').getByRole('button', { name: 'Rikthe' }));

    expect(await screen.findByText('Shënimi u rikthye.')).toBeInTheDocument();
    expect(mutations(server)).toEqual([{ method: 'POST', url: '/trash/5/restore', userId: 1, body: undefined }]);
    expect(page().queryByText('Takim i vjetër')).not.toBeInTheDocument();
  });

  test('Fshi përgjithmonë needs a second click (Konfirmo fshirjen); Anulo backs out', async () => {
    const server = fakeServer();
    const { user } = await renderApp('/trash');
    await page().findByText('Takim i vjetër');

    await user.click(row('Takim i vjetër').getByRole('button', { name: 'Fshi përgjithmonë' }));
    expect(mutations(server)).toEqual([]);
    await user.click(row('Takim i vjetër').getByRole('button', { name: 'Anulo' }));
    expect(row('Takim i vjetër').getByRole('button', { name: 'Fshi përgjithmonë' })).toBeInTheDocument();

    await user.click(row('Takim i vjetër').getByRole('button', { name: 'Fshi përgjithmonë' }));
    await user.click(row('Takim i vjetër').getByRole('button', { name: 'Konfirmo fshirjen' }));

    expect(await screen.findByText('Shënimi u fshi përgjithmonë.')).toBeInTheDocument();
    expect(mutations(server)).toEqual([{ method: 'DELETE', url: '/trash/5', userId: 1, body: undefined }]);
    expect(page().queryByText('Takim i vjetër')).not.toBeInTheDocument();
  });

  test("a failed action shows the API's message", async () => {
    const server = fakeServer();
    server.override('POST /trash/5/restore', [404, { success: false, message: 'Shënimi nuk u gjet në kosh.' }]);
    const { user } = await renderApp('/trash');
    await page().findByText('Takim i vjetër');

    await user.click(row('Takim i vjetër').getByRole('button', { name: 'Rikthe' }));

    const toast = await screen.findByRole('alert');
    expect(toast).toHaveTextContent('Shënimi nuk u rikthye');
    expect(toast).toHaveTextContent('Shënimi nuk u gjet në kosh.');
  });

  test('several selected notes can be restored together', async () => {
    const server = fakeServer();
    const { user } = await renderApp('/trash');
    await page().findByText('Takim i vjetër');

    await user.click(page().getByRole('checkbox', { name: 'Zgjidh „Takim i vjetër”' }));
    await user.click(page().getByRole('checkbox', { name: 'Zgjidh „Draft i hedhur”' }));
    expect(page().getByText('2 shënime të zgjedhura')).toBeInTheDocument();

    await user.click(page().getByRole('button', { name: 'Rikthe të zgjedhurat' }));

    expect(await screen.findByText('2 shënime u rikthyen.')).toBeInTheDocument();
    expect(mutations(server).map((r) => `${r.method} ${r.url}`).sort()).toEqual([
      'POST /trash/5/restore',
      'POST /trash/6/restore',
    ]);
    expect(await page().findByText('Koshi është bosh')).toBeInTheDocument();
  });

  test('select all, then delete them together after confirming', async () => {
    const server = fakeServer();
    const { user } = await renderApp('/trash');
    await page().findByText('Takim i vjetër');

    await user.click(page().getByRole('checkbox', { name: 'Zgjidh të gjitha' }));
    await user.click(page().getByRole('button', { name: 'Fshi të zgjedhurat' }));
    expect(mutations(server)).toEqual([]);
    await user.click(page().getByRole('button', { name: 'Konfirmo fshirjen (2)' }));

    expect(await page().findByText('Koshi është bosh')).toBeInTheDocument();
    expect(mutations(server).map((r) => `${r.method} ${r.url}`).sort()).toEqual(['DELETE /trash/5', 'DELETE /trash/6']);
  });

  test('an empty trash says so', async () => {
    fakeServer();
    await renderApp('/trash', { userId: 5 });

    expect(await page().findByText('Koshi është bosh')).toBeInTheDocument();
  });
});
