import { createRootRoute, createRoute, createRouter, redirect } from '@tanstack/react-router';
import Layout from './components/Layout.jsx';
import NotFoundPage from './components/NotFoundPage.jsx';
import { ToastProvider } from './components/Toast.jsx';
import NoteDetailsPage from './features/note-details/NoteDetailsPage.jsx';
import NotesListPage from './features/notes-list/NotesListPage.jsx';
import SharedNotesListPage from './features/shared-notes-list/SharedNotesListPage.jsx';
import TrashListPage from './features/trash-list/TrashListPage.jsx';

// Code-based route tree: every view has its own URL, so refresh and the
// back button work. Routes stay in this one file; pages live in their feature.

const rootRoute = createRootRoute({
  component: () => (
    <ToastProvider>
      <Layout />
    </ToastProvider>
  ),
  notFoundComponent: NotFoundPage,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/notes', replace: true });
  },
});

const notesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/notes',
  component: NotesListPage,
});

const noteRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/notes/$noteId',
  component: NoteDetailsPage,
});

const sharedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/shared',
  component: SharedNotesListPage,
});

const trashRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/trash',
  component: TrashListPage,
});

const routeTree = rootRoute.addChildren([indexRoute, notesRoute, noteRoute, sharedRoute, trashRoute]);

export const router = createRouter({ routeTree, defaultPreload: 'intent' });
