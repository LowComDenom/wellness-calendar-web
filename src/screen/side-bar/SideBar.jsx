import useUserData from '../../context/useUserData'

import NoteForm from '../notes/NoteForm'
import NoteList from './NoteList'

/**
 * @returns Side bar component that allows creating, editing, and deleting notes
 */
export default function SideBar({
  date,
  isClosing,
  onClose,
  onCloseComplete,
  isCreating,
  setCreating,
  setNoteStatus,
  noteStatus,
}) {
  const { setNote, selectedNote, dateNotes } = useUserData()

  const handleSelectNote = () => {
    setCreating(false)
    setNoteStatus(false)
  }

  return (
    <aside
      onAnimationEnd={(event) => {
        if (isClosing && event.target === event.currentTarget) {
          onCloseComplete()
        }
      }}
      className={`glass-elevated ${
        isClosing ? 'sidebar-exit' : 'sidebar-enter'
      } absolute inset-x-0 bottom-0 z-30 flex max-h-[80%] flex-col overflow-hidden rounded-[2rem] p-5 lg:relative lg:inset-x-auto lg:bottom-auto lg:z-20 lg:max-h-full lg:w-96 lg:shrink-0 lg:self-start`}
    >
      <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-indigo-700">
            Selected Date
          </p>
          <h3 className="text-xl font-semibold tracking-tight text-slate-900">{date}</h3>
        </div>

        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="glass-btn h-8 w-8 rounded-full text-sm font-semibold text-slate-600"
        >
          ✕
        </button>
      </div>

      <div className="glass-scroll -mx-1.5 min-h-0 flex-1 overflow-y-auto px-1.5 py-1">
        {dateNotes && dateNotes.length > 0 && (
          <div className="mb-4">
            <NoteList notes={dateNotes} onSelectNote={handleSelectNote} />
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setNote(null)
            setNoteStatus(true)
            setCreating(true)
          }}
          className="glass-btn mb-4 w-full rounded-full py-2 text-sm font-semibold text-indigo-800"
        >
          + New Note
        </button>

        {(selectedNote || isCreating) && (
          <NoteForm
            key={selectedNote ? `note-${selectedNote.id}` : `new-${date}`}
            note={selectedNote}
            currentDate={date}
            noteStatus={noteStatus}
            setNoteStatus={setNoteStatus}
            setCreating={setCreating}
          />
        )}
      </div>
    </aside>
  )
}
