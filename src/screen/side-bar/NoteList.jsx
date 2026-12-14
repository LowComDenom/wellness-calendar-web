import NotePreview from '../notes/NotePreview'

/**
 * Renders a vertical list of selectable `NotePreview` cards for a given date.
 *
 * @param {{ notes: Array<object>, onSelectNote?: () => void }} props - Component props.
 * @returns {import('react').JSX.Element} List container of note preview cards.
 */
export default function NoteList({ notes, onSelectNote }) {
  return (
    <div className="flex flex-col gap-2.5">
      {notes.map((note) => (
        <NotePreview
          key={note.id}
          title={note.title}
          type={note.type}
          description={note.description}
          fields={note.fields}
          id={note.id}
          onSelect={onSelectNote}
        />
      ))}
    </div>
  )
}
