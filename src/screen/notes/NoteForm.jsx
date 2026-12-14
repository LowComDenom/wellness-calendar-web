import { useState } from 'react'

import useAccount from '../../context/useAccount'
import useUserData from '../../context/useUserData'

const FIELDS_BY_TYPE = {
  nutrition: [
  'Meal type',
  'Planned meal time',
  'Actual meal time',
  'Pre-meal assessment',
  'Meal details',
  'Post-meal reflection',
  'Grain, starch, sugar present?',
  'Snacking?',
    'Walked after meal?'
  ],
  fitness: [
    'Activity',
    'Duration',
    'How did it feel?'
  ],
  hydration: [
    'Fluid type',
    'Volume'
  ]
}

function makeForm(note, currentDate) {
  const type = note?.type ?? ''
  const defaultFields = (FIELDS_BY_TYPE[type] ?? []).map((title) => ({
    title,
    value: '',
  }))

  return {
    date: note?.date ?? currentDate ?? '',
    title: note?.title ?? '',
    type,
    description: note?.description ?? '',
    fields: note?.fields ?? defaultFields,
  }
}

/**
 *
 * @param {*} note - note object
 * @param {*} currentDate - the current date
 * @returns a form component that allows creating, editing, and deleting notes
 */
export default function NoteForm({ note, currentDate, noteStatus, setNoteStatus }) {
  const { token } = useAccount()
  const { newNote, patchNote, deleteNote } = useUserData()

  const [form, setForm] = useState(() => makeForm(note, currentDate))
  const [error, setError] = useState('')

  const updateField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const updateNoteField = (index, value) => {
    setForm((previous) => ({
      ...previous,
      fields: previous.fields.map((field, i) =>
        i === index ? { ...field, value } : field
      ),
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const payload = {
      ...form,
      fields: form.fields.map(({ title, value }) => ({ title, value })),
    }

    try {
      if (note) {
        await patchNote(token, { ...payload, id: note.id })
      } else {
        await newNote(token, payload)
      }
    } catch (e) {
      setError(e.message || 'Could not save the note.')
    }
  }

  if (noteStatus) return (
    <div className='flex flex-col gap-1'>
      <legend>Select a type of note:</legend>
      <button onClick={() => {
        setForm(makeForm({ type: 'nutrition' }, currentDate));
        setNoteStatus(false);
      }
      }>Nutrition</button>
      <button onClick={() => {
        setForm(makeForm({ type: 'fitness' } , currentDate));
        setNoteStatus(false);
      }
      }>Fitness</button>
      <button onClick={() => {
        setForm(makeForm({ type: 'hydration' }, currentDate));
        setNoteStatus(false);
      }
      }>Hydration</button>
    </div>
  )

  return (
    <form onSubmit={handleSubmit} className="bg-white flex flex-col gap-2 p-2">
      <label>
        Date
        <input
          name="date"
          type="date"
          required
          value={form.date}
          onChange={(event) => updateField('date', event.target.value)}
          className="bg-gray-100 text-black p-1"
        />
      </label>

      <label>
        Title
        <input
          name="title"
          value={form.title}
          onChange={(event) => updateField('title', event.target.value)}
          className="bg-gray-100 text-black p-1"
        />
      </label>

      <label>
        Type
        <input
          name="type"
          required
          value={form.type}
          onChange={(event) => updateField('type', event.target.value)}
          className="bg-gray-100 text-black p-1"
        />
      </label>

      <label>
        Description
        <input
          name="description"
          value={form.description}
          onChange={(event) => updateField('description', event.target.value)}
          className="bg-gray-100 text-black p-1"
        />
      </label>

      {form.fields.map((field, index) => (
        <label key={field.title}>
          {field.title}
          <input
            value={field.value ?? ''}
            onChange={(event) => updateNoteField(index, event.target.value)}
            className="bg-gray-100 text-black p-1"
          />
        </label>
      ))}

      {error && <p role="alert" className='text-red-400' >{error}</p>}

      <button type="submit" className="bg-green-400 p-1">
        {note ? 'Save' : 'Create note'}
      </button>
      <button type='submit' disabled={!note} onClick={() => deleteNote(token, note)} className='bg-red-400 p-1'>
        Delete
      </button>
    </form>
  )
}
