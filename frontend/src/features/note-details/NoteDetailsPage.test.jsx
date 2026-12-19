import { screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { fakeServer } from '../../test/fakeServer.js';
import { page, renderApp } from '../../test/renderApp.jsx';

describe('note page (/notes/$noteId)', () => {
  test('a shared note is read-only: rendered Markdown, a banner naming the owner, no edit controls', async () => {
    fakeServer();
    await renderApp('/notes/3', { userId: 1 });

    expect(await page().findByRole('heading', { name: 'Plani i marketingut' })).toBeInTheDocument();
    expect(page().getByText(/Ndarë nga/)).toHaveTextContent('Ndarë nga Besnik Hoxha · Vetëm për lexim');
    expect(page().getByRole('heading', { level: 2, name: 'Buxheti' })).toBeInTheDocument();

    expect(page().queryByRole('textbox')).not.toBeInTheDocument();
    expect(page().queryByRole('button', { name: 'Ruaj' })).not.toBeInTheDocument();
    expect(page().queryByRole('button', { name: 'Hidhe në kosh' })).not.toBeInTheDocument();
    expect(page().getByRole('link', { name: /Të ndara me mua/ })).toHaveAttribute('href', '/shared');
  });

  test('the shared list shows who shared each note and opens it', async () => {
    fakeServer();
    const { user, router } = await renderApp('/shared', { userId: 5 });

    expect(await page().findByText('Nga Besnik Hoxha')).toBeInTheDocument();
    expect(page().getByText('Nga Arta Krasniqi')).toBeInTheDocument();

    await user.click(page().getByRole('link', { name: /Plani i marketingut/ }));
    expect(await page().findByText(/Ndarë nga/)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/notes/3');
  });

  test("a note the user can't see shows the API's message and a way back", async () => {
    fakeServer();
    await renderApp('/notes/4', { userId: 1 }); // Besnik's, not shared with Arta

    const alert = await page().findByRole('alert');
    expect(alert).toHaveTextContent('Shënimi nuk mund të hapet');
    expect(alert).toHaveTextContent('Shënimi nuk u gjet.');
    // A 404 won't change by retrying.
    expect(page().queryByRole('button', { name: 'Provo përsëri' })).not.toBeInTheDocument();
    expect(page().getByRole('link', { name: /Kthehu te shënimet e mia/ })).toHaveAttribute('href', '/notes');
  });

  describe('sidebar highlight', () => {
    // Desktop sidebar and mobile tabs both render in jsdom; check them all.
    const current = () => screen.queryAllByRole('link', { current: 'page' }).map((a) => a.getAttribute('href'));

    test('a shared note highlights "Të ndara me mua", without fetching the note twice', async () => {
      const server = fakeServer();
      await renderApp('/notes/3', { userId: 1 });
      await page().findByText(/Ndarë nga/);

      expect(current()).toEqual(['/shared', '/shared']);
      expect(server.requests.filter((r) => r.url === '/notes/3')).toHaveLength(1);
    });

    test('your own note highlights "Shënimet e mia"', async () => {
      fakeServer();
      await renderApp('/notes/2', { userId: 1 });
      await page().findByDisplayValue('Retro e sprintit');

      expect(current()).toEqual(['/notes', '/notes']);
    });

    test('each list highlights its own section', async () => {
      fakeServer();
      const { user } = await renderApp('/notes');
      expect(current()).toEqual(['/notes', '/notes']);

      await user.click(screen.getAllByRole('link', { name: /^Koshi/ })[0]);
      await page().findByRole('heading', { name: 'Koshi' });
      expect(current()).toEqual(['/trash', '/trash']);
    });
  });
});
