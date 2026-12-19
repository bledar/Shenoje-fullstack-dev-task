import MarkdownView from '../../../components/MarkdownView.jsx';
import NoteHeader from '../../../components/NoteHeader.jsx';
import NoteMeta from '../../../components/NoteMeta.jsx';

// A note shared with the user: read-only, with a banner naming the owner.
export default function SharedNoteView({ note }) {
  return (
    <>
      <NoteHeader backTo="/shared" backLabel="Të ndara me mua" />
      <div className="flex-1 overflow-auto">
        <div className="m-4 mb-0 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 ring-1 ring-amber-200 sm:m-5 sm:mb-0">
          Ndarë nga <b className="font-medium">{note.owner_name}</b> · Vetëm për lexim
        </div>
        <div className="space-y-3 p-4 sm:p-5">
          <h1 className="text-lg font-semibold break-words">{note.title}</h1>
          <NoteMeta note={note} />
          <MarkdownView text={note.body} />
        </div>
      </div>
    </>
  );
}
