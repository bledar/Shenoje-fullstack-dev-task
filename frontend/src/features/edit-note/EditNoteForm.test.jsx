import { screen, waitFor } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { fakeServer } from '../../test/fakeServer.js';
import { page, renderApp } from '../../test/renderApp.jsx';

const titleInput = () => page().getByRole('textbox', { name: 'Titulli' });
const bodyInput = () => page().getByRole('textbox', { name: 'Përmbajtja (Markdown)' });
const saveButton = () => page().getByRole('button', { name: 'Ruaj' });

async function openOwnNote(server = fakeServer()) {
  const app = await renderApp('/notes/2', { userId: 1 });
  await page().findByDisplayValue('Retro e sprintit');
  return { server, ...app };
}

describe('editing your own note', () => {
  test('Ruaj is disabled until something changes, then saves title and body with PATCH', async () => {
    const { server, user } = await openOwnNote();
    expect(saveButton()).toBeDisabled();

    await user.clear(titleInput());
    await user.type(titleInput(), '  Retro e sprintit 12  ');
    await user.type(bodyInput(), ' Shtesë.');
    await user.click(saveButton());

    expect(await screen.findByText('Shënimi u ruajt.')).toBeInTheDocument();
    expect(server.requests.find((r) => r.method === 'PATCH')).toEqual({
      method: 'PATCH',
      url: '/notes/2',
      userId: 1,
      body: { title: '  Retro e sprintit 12  ', body: 'Çfarë shkoi mirë. Shtesë.' },
    });
    // The saved note (trimmed by the API) is the new starting point.
    expect(titleInput()).toHaveValue('Retro e sprintit 12');
    expect(saveButton()).toBeDisabled();
  });

  test('an empty title shows the error next to the field and cannot be saved', async () => {
    const { server, user } = await openOwnNote();

    await user.clear(titleInput());

    expect(titleInput()).toHaveAttribute('aria-invalid', 'true');
    expect(titleInput()).toHaveAccessibleDescription('Titulli nuk mund të jetë bosh.');
    expect(saveButton()).toBeDisabled();
    expect(server.requests.some((r) => r.method === 'PATCH')).toBe(false);

    // Fixing it clears the error.
    await user.type(titleInput(), 'Titull i ri');
    expect(titleInput()).toHaveAttribute('aria-invalid', 'false');
    expect(saveButton()).toBeEnabled();
  });

  test("the API's validation errors show next to the field, and its message in a toast", async () => {
    const server = fakeServer();
    server.override('PATCH /notes/2', [
      400,
      {
        success: false,
        message: 'Të dhënat e shënimit nuk janë të vlefshme.',
        code: 'VALIDATION_ERROR',
        errors: { body: 'Përmbajtja mund të ketë deri në 50 000 karaktere.' },
      },
    ]);
    const { user } = await openOwnNote(server);

    await user.type(bodyInput(), '!');
    await user.click(saveButton());

    const toast = await screen.findByRole('alert');
    expect(toast).toHaveTextContent('Shënimi nuk u ruajt');
    expect(toast).toHaveTextContent('Të dhënat e shënimit nuk janë të vlefshme.');
    expect(bodyInput()).toHaveAccessibleDescription('Përmbajtja mund të ketë deri në 50 000 karaktere.');
    // Nothing was lost.
    expect(bodyInput()).toHaveValue('Çfarë shkoi mirë.!');
  });

  test('Shkruaj / Parapamje switch between the Markdown text and its preview', async () => {
    const { user } = await openOwnNote();

    await user.clear(bodyInput());
    await user.type(bodyInput(), '## Vendime');
    await user.click(page().getByRole('tab', { name: 'Parapamje' }));

    expect(page().getByRole('tab', { name: 'Parapamje' })).toHaveAttribute('aria-selected', 'true');
    expect(page().getByRole('heading', { level: 2, name: 'Vendime' })).toBeInTheDocument();
    expect(page().queryByRole('textbox', { name: 'Përmbajtja (Markdown)' })).not.toBeInTheDocument();

    await user.click(page().getByRole('tab', { name: 'Shkruaj' }));
    expect(bodyInput()).toHaveValue('## Vendime');
  });

  test('Hidhe në kosh moves the note to the trash and goes back to the list', async () => {
    const { server, user, router } = await openOwnNote();

    await user.click(page().getByRole('button', { name: 'Hidhe në kosh' }));

    expect(await screen.findByText('Shënimi u hodh në kosh.')).toBeInTheDocument();
    expect(server.requests).toContainEqual({ method: 'DELETE', url: '/notes/2', userId: 1, body: undefined });
    expect(router.state.location.pathname).toBe('/notes');
    expect(await page().findByText('Takimi javor i produktit')).toBeInTheDocument();
    expect(page().queryByText('Retro e sprintit')).not.toBeInTheDocument();
  });
});

describe('leaving with unsaved changes', () => {
  // hidden: a closed <dialog> is not in the accessibility tree (and has no name yet).
  const leaveDialog = () => screen.getByRole('dialog', { hidden: true });
  const koshiLink = () => screen.getAllByRole('link', { name: /^Koshi/ })[0];

  test('asks first: Qëndro keeps the edits, Largohu pa ruajtur leaves', async () => {
    const { user, router } = await openOwnNote();
    await user.type(titleInput(), ' (draft)');

    await user.click(koshiLink());
    await waitFor(() => expect(leaveDialog()).toHaveAttribute('open'));
    expect(leaveDialog()).toHaveAccessibleName('Keni ndryshime të paruajtura');
    expect(router.state.location.pathname).toBe('/notes/2');

    await user.click(screen.getByRole('button', { name: 'Qëndro' }));
    await waitFor(() => expect(leaveDialog()).not.toHaveAttribute('open'));
    expect(router.state.location.pathname).toBe('/notes/2');
    expect(titleInput()).toHaveValue('Retro e sprintit (draft)');

    await user.click(koshiLink());
    await waitFor(() => expect(leaveDialog()).toHaveAttribute('open'));
    await user.click(screen.getByRole('button', { name: 'Largohu pa ruajtur' }));
    expect(await page().findByRole('heading', { name: 'Koshi' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/trash');
  });

  test("doesn't ask when nothing changed", async () => {
    const { user, router } = await openOwnNote();

    await user.click(koshiLink());

    expect(await page().findByRole('heading', { name: 'Koshi' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/trash');
  });
});
