import { screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { fakeServer } from '../../test/fakeServer.js';
import { page, renderApp } from '../../test/renderApp.jsx';

describe('Shënimet e mia (/notes)', () => {
  test("shows the user's own notes as cards, without trashed ones, with who they're shared with", async () => {
    fakeServer();
    await renderApp('/notes');

    expect(await page().findByText('Takimi javor i produktit')).toBeInTheDocument();
    expect(page().getByText('Retro e sprintit')).toBeInTheDocument();
    expect(page().getByText('E ndarë me 1')).toBeInTheDocument();
    expect(page().queryByText('Takim i vjetër')).not.toBeInTheDocument(); // in the trash
    // Cards link to the note page.
    expect(page().getByRole('link', { name: /Retro e sprintit/ })).toHaveAttribute('href', '/notes/2');
  });

  test('the search box filters by title, ignoring case', async () => {
    fakeServer();
    const { user } = await renderApp('/notes');
    await page().findByText('Takimi javor i produktit');

    await user.type(page().getByRole('searchbox', { name: 'Kërko sipas titullit' }), 'RETRO');
    expect(page().getByText('Retro e sprintit')).toBeInTheDocument();
    expect(page().queryByText('Takimi javor i produktit')).not.toBeInTheDocument();

    await user.clear(page().getByRole('searchbox'));
    await user.type(page().getByRole('searchbox'), 'asgjë');
    expect(page().getByText('Asnjë rezultat')).toBeInTheDocument();
  });

  test('shows a loading state, then the empty state for a user with no notes', async () => {
    fakeServer();
    await renderApp('/notes', { userId: 5 });

    expect(page().getByRole('status', { name: 'Duke u ngarkuar' })).toBeInTheDocument();
    expect(await page().findByText('Nuk keni asnjë shënim')).toBeInTheDocument();
  });

  test("an API error shows the API's own message, with a retry for server errors", async () => {
    const server = fakeServer();
    server.override('GET /notes', [500, { success: false, message: 'Ndodhi një gabim në server.' }]);
    const { user } = await renderApp('/notes');

    const alert = await page().findByRole('alert');
    expect(alert).toHaveTextContent('Ndodhi një gabim në server.');

    server.override('GET /notes', () => [200, { success: true, notes: [] }]);
    await user.click(page().getByRole('button', { name: 'Provo përsëri' }));
    expect(await page().findByText('Nuk keni asnjë shënim')).toBeInTheDocument();
  });

  test('the sidebar shows a count for each section', async () => {
    fakeServer();
    await renderApp('/notes');

    // Desktop sidebar and mobile tabs both render in jsdom: check the first.
    // A link's name is its label followed by the count ("Koshi2").
    const [mine] = await screen.findAllByRole('link', { name: /^Shënimet e mia\s*2$/ });
    expect(mine).toHaveAttribute('href', '/notes');
    expect(screen.getAllByRole('link', { name: /^Të ndara me mua\s*1$/ })[0]).toHaveAttribute('href', '/shared');
    expect(screen.getAllByRole('link', { name: /^Koshi\s*2$/ })[0]).toHaveAttribute('href', '/trash');
  });
});
