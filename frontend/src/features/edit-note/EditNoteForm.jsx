import { useForm } from '@tanstack/react-form';
import { useBlocker } from '@tanstack/react-router';
import { useState } from 'react';
import MarkdownView from '../../components/MarkdownView.jsx';
import NoteHeader from '../../components/NoteHeader.jsx';
import NoteMeta from '../../components/NoteMeta.jsx';
import { useToast } from '../../components/Toast.jsx';
import UnsavedChangesDialog from '../../components/UnsavedChangesDialog.jsx';
import { useRegisterUnsavedChanges } from '../../context/UnsavedChangesContext.jsx';
import TrashNoteButton from '../trash-note/TrashNoteButton.jsx';
import { useUpdateNote } from './useUpdateNote.js';
import { validateBody, validateTitle } from './validation.js';

const inputFocus = 'focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none';
const errorBorder = (hasError) => (hasError ? 'border-red-400' : 'border-slate-200');

// The owner's view: title and Markdown body managed by TanStack Form.
// - The same rules as the API run on every change (validation.js).
// - On save, the API's own errors are put on the fields (errors.title /
//   errors.body) and its message is shown in a toast.
// - Leaving with unsaved changes asks first (useBlocker), and so does
//   switching user (useRegisterUnsavedChanges, asked by the user picker).
export default function EditNoteForm({ note }) {
  const toast = useToast();
  const updateNote = useUpdateNote(note.id);
  const [tab, setTab] = useState('write');

  const form = useForm({
    defaultValues: { title: note.title, body: note.body },
    onSubmit: async ({ value, formApi }) => {
      try {
        const saved = await updateNote.mutateAsync(value);
        // The saved note (title trimmed by the API) becomes the new baseline,
        // so the form is "unchanged" again and Ruaj is disabled.
        formApi.reset({ title: saved.title, body: saved.body });
        toast.success('Shënimi u ruajt.');
      } catch (error) {
        // Errors under onSubmit are cleared by TanStack Form as soon as the
        // field is edited and passes its own checks.
        formApi.setErrorMap({ onSubmit: { form: error.message, fields: error.errors } });
        toast.error('Shënimi nuk u ruajt', error.message);
      }
    },
  });

  // Unsaved = the values differ from the last saved note. Read from form.state
  // when a navigation happens, so it is always the current answer.
  const hasUnsavedChanges = () => !form.state.isDefaultValue;
  const blocker = useBlocker({
    // In-app navigation (links, back/forward): our dialog decides.
    shouldBlockFn: hasUnsavedChanges,
    // Refresh or closing the tab: the browser shows its own warning.
    enableBeforeUnload: hasUnsavedChanges,
    withResolver: true,
  });
  // Switching user is not a navigation: the user picker asks this instead.
  useRegisterUnsavedChanges(hasUnsavedChanges);

  const tabClass = (name) =>
    `px-3 py-2 ${tab === name ? 'border-b-2 border-brand-600 font-medium text-brand-700' : 'text-slate-500 hover:text-slate-700'}`;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
      className="flex min-h-0 flex-1 flex-col"
    >
      <NoteHeader backTo="/notes" backLabel="Shënimet e mia">
        <TrashNoteButton noteId={note.id} />
        <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting, s.isDefaultValue]}>
          {([canSubmit, isSubmitting, isDefaultValue]) => (
            <button
              type="submit"
              disabled={!canSubmit || isSubmitting || isDefaultValue}
              className="rounded-lg bg-brand-600 px-3 py-1.5 font-medium text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Duke ruajtur…' : 'Ruaj'}
            </button>
          )}
        </form.Subscribe>
      </NoteHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-4 sm:p-5">
        <form.Field name="title" validators={{ onChange: ({ value }) => validateTitle(value) }}>
          {(field) => {
            const error = field.state.meta.errors[0];
            return (
              <div>
                <input
                  name={field.name}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  aria-label="Titulli"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'title-error' : undefined}
                  className={`w-full rounded-lg border px-3 py-2 text-lg font-semibold ${inputFocus} ${errorBorder(error)}`}
                />
                {error && (
                  <p id="title-error" className="mt-1 text-xs text-red-600">
                    {error}
                  </p>
                )}
              </div>
            );
          }}
        </form.Field>

        <NoteMeta note={note} showUpdated />

        <div className="flex border-b border-slate-200 text-xs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'write'} onClick={() => setTab('write')} className={tabClass('write')}>
            Shkruaj
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'preview'}
            onClick={() => setTab('preview')}
            className={tabClass('preview')}
          >
            Parapamje
          </button>
        </div>

        <form.Field name="body" validators={{ onChange: ({ value }) => validateBody(value) }}>
          {(field) => {
            const error = field.state.meta.errors[0];
            return (
              <>
                {tab === 'write' ? (
                  <textarea
                    name={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    aria-label="Përmbajtja (Markdown)"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'body-error' : undefined}
                    className={`min-h-64 w-full flex-1 resize-none rounded-lg border p-3 font-mono text-sm ${inputFocus} ${errorBorder(error)}`}
                  />
                ) : (
                  <div className="min-h-64 flex-1 rounded-lg border border-slate-200 p-3">
                    <MarkdownView text={field.state.value} />
                  </div>
                )}
                {error && (
                  <p id="body-error" className="text-xs text-red-600">
                    {error}
                  </p>
                )}
              </>
            );
          }}
        </form.Field>
      </div>

      <UnsavedChangesDialog open={blocker.status === 'blocked'} onStay={blocker.reset} onLeave={blocker.proceed} />
    </form>
  );
}
