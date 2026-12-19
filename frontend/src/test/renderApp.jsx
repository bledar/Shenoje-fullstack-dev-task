import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider } from '../context/AuthContext.jsx';
import { routeTree } from '../router.jsx';

// Renders the whole app (same providers as main.jsx, the real route tree) at
// `url`, as `userId` (saved in localStorage like a returning visitor).
// Pair it with fakeServer() for the API. Resolves once the layout is on screen.
export async function renderApp(url, { userId = 1 } = {}) {
  if (userId) localStorage.setItem('shenime.userId', String(userId));

  // No retries, so error states show at once.
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createRouter({ routeTree, history: createMemoryHistory({ initialEntries: [url] }) });
  const user = userEvent.setup();

  render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>,
  );
  // The router renders asynchronously; wait for the layout.
  await screen.findByRole('main');

  return { user, router, queryClient };
}

// The page content. The sidebar is rendered twice (desktop + mobile; jsdom has
// no CSS), so page assertions look inside <main> only.
export const page = () => within(screen.getByRole('main'));
