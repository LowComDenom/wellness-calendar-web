import NotePreview from '../notes/NotePreview'

/**
 * Renders a vertical list of selectable `NotePreview` cards.
 *
 * @param {{ notes: Array<object>, showDate?: boolean, onSelectNote?: () => void }} props - Component props.
 * @returns {import('react').JSX.Element} List container of note preview cards.
 */
export default function NoteList({ notes, showDate = false, onSelectNote }) {
  return (
    <div className="flex flex-col gap-2.5">
      {notes.map((note) => (
        <NotePreview
          key={note.id}
          title={note.title}
          type={note.type}
          date={showDate ? note.date : undefined}
          description={note.description}
          fields={note.fields}
          id={note.id}
          onSelect={onSelectNote}
        />
      ))}
    </div>
  )
}
