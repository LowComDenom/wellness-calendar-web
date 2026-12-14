import { useMemo, useState } from 'react'

import useAccount from '../../context/useAccount'
import useUserData from '../../context/useUserData'

const FIELDS_BY_TYPE = {
  NUTRITION: [
    'Meal type',
    'Planned meal time',
    'Actual meal time',
    'Pre-meal assessment',
    'Meal details',
    'Post-meal reflection',
    'Grain, starch, sugar present?',
    'Walked after meal?',
  ],
  FITNESS: ['Activity', 'Duration', 'How did it feel?'],
  HYDRATION: ['Fluid type', 'Volume'],
}

const NOTE_TYPES = ['NUTRITION', 'FITNESS', 'HYDRATION']
const MEAL_TYPES = ['Breakfast', 'Brunch', 'Lunch', 'Dinner', 'Snack', 'Dessert']
const TIME_FIELDS = new Set(['Planned meal time', 'Actual meal time'])
const YES_NO_FIELDS = new Set(['Walked after meal?'])

function normalizeTimeValue(value) {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (/^\d{2}:\d{2}(:\d{2})?$/.test(trimmed)) return trimmed.slice(0, 5)

  const match = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!match) return ''

  let hours = Number(match[1])
  const minutes = match[2]
  const period = match[3].toUpperCase()
  if (hours < 1 || hours > 12) return ''

  if (period === 'PM' && hours !== 12) hours += 12
  if (period === 'AM' && hours === 12) hours = 0

  return `${String(hours).padStart(2, '0')}:${minutes}`
}

function normalizeYesNo(value) {
  if (typeof value !== 'string') return ''
  const lower = value.trim().toLowerCase()
  if (lower.startsWith('y')) return 'Yes'
  if (lower.startsWith('n')) return 'No'
  return ''
}

function normalizeFieldValue(title, value) {
  if (TIME_FIELDS.has(title)) return normalizeTimeValue(value)
  if (YES_NO_FIELDS.has(title)) return normalizeYesNo(value)
  return value ?? ''
}

function reconcileFieldsForType(type, existingFields = []) {
  const allowedTitles = FIELDS_BY_TYPE[type]
  if (!allowedTitles) return []

  const existingByTitle = new Map(
    existingFields
      .filter((field) => field && typeof field.title === 'string')
      .map((field) => [field.title, field.value])
  )

  return allowedTitles.map((title) => ({
    title,
    value: normalizeFieldValue(title, existingByTitle.get(title) ?? ''),
  }))
}

function hasIncompatibleFields(note) {
  if (!note?.fields) return false
  const type = (note.type ?? '').toUpperCase()
  const allowed = new Set(FIELDS_BY_TYPE[type] ?? [])
  return note.fields.some((field) => !allowed.has(field?.title))
}

function makeForm(note, currentDate) {
  const type = (note?.type ?? '').toUpperCase()
  const fields = reconcileFieldsForType(type, note?.fields ?? [])

  return {
    date: note?.date ?? currentDate ?? '',
    title: note?.title ?? '',
    type,
    description: note?.description ?? '',
    fields,
  }
}

function areFormsEqual(a, b) {
  if (
    a.date !== b.date ||
    a.title !== b.title ||
    a.type !== b.type ||
    a.description !== b.description ||
    a.fields.length !== b.fields.length
  ) {
    return false
  }

  return a.fields.every(
    (field, index) =>
      field.title === b.fields[index].title &&
      (field.value ?? '') === (b.fields[index].value ?? '')
  )
}

function GlassSelect({
  name,
  value,
  options,
  placeholder,
  onChange,
  required = false,
  uppercase = false,
}) {
  const normalizedValue = uppercase ? (value ?? '').toUpperCase() : (value ?? '')
  const allOptions =
    normalizedValue && !options.includes(normalizedValue)
      ? [normalizedValue, ...options]
      : options

  return (
    <div className="relative">
      <select
        name={name}
        required={required}
        value={normalizedValue}
        onChange={(event) =>
          onChange(uppercase ? event.target.value.toUpperCase() : event.target.value)
        }
        className={`glass-input appearance-none rounded-xl py-2.5 pl-3.5 pr-9 text-sm cursor-pointer ${
          uppercase ? 'font-semibold uppercase tracking-wide' : 'font-medium'
        }`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {allOptions.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
      >
        <path d="M6 8l4 4 4-4" />
      </svg>
    </div>
  )
}

/**
 * @param {*} note - note object
 * @param {*} currentDate - the current date
 * @returns a form component that allows creating, editing, and deleting notes
 */
export default function NoteForm({ note, currentDate, noteStatus, setNoteStatus, setCreating }) {
  const { token } = useAccount()
  const { newNote, patchNote, deleteNote } = useUserData()

  const initialForm = useMemo(() => makeForm(note, currentDate), [note, currentDate])
  const hadIncompatibleFields = useMemo(() => hasIncompatibleFields(note), [note])
  const [form, setForm] = useState(() => initialForm)
  const [error, setError] = useState('')

  const hasChanges = !note || hadIncompatibleFields || !areFormsEqual(form, initialForm)

  const updateField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const updateType = (nextType) => {
    const normalizedType = nextType.toUpperCase()
    setForm((previous) => ({
      ...previous,
      type: normalizedType,
      fields: reconcileFieldsForType(normalizedType, previous.fields),
    }))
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
    if (note && !hasChanges) return
    setError('')

    const normalizedType = form.type.trim().toUpperCase()
    const payload = {
      ...form,
      type: normalizedType,
      fields: reconcileFieldsForType(normalizedType, form.fields),
    }

    try {
      if (note) {
        await patchNote(token, { ...payload, id: note.id })
      } else {
        await newNote(token, payload)
        setCreating?.(false)
      }
    } catch (e) {
      setError(e.message || 'Could not save the note.')
    }
  }

  if (noteStatus && !note) {
    return (
      <div className="glass-subtle flex flex-col gap-2.5 rounded-2xl p-4">
        <label className="flex flex-col gap-1.5">
          <span className="pl-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
            Select a note type
          </span>
          <GlassSelect
            name="note-type-select"
            value=""
            options={NOTE_TYPES}
            placeholder="Choose a type..."
            uppercase
            onChange={(selectedType) => {
              if (!selectedType) return
              setForm(makeForm({ type: selectedType }, currentDate))
              setNoteStatus(false)
            }}
          />
        </label>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="glass-subtle flex flex-col gap-3 rounded-2xl p-4">
      <label className="flex flex-col gap-1">
        <span className="pl-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
          Date
          <span aria-hidden="true" className="ml-0.5 text-rose-500">*</span>
        </span>
        <input
          name="date"
          type="date"
          required
          value={form.date}
          onChange={(event) => updateField('date', event.target.value)}
          className="glass-input rounded-xl px-3 py-2 text-sm"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="pl-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
          Title
        </span>
        <input
          name="title"
          value={form.title}
          onChange={(event) => updateField('title', event.target.value)}
          className="glass-input rounded-xl px-3 py-2 text-sm"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="pl-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
          Type
          <span aria-hidden="true" className="ml-0.5 text-rose-500">*</span>
        </span>
        <GlassSelect
          name="type"
          required
          value={form.type}
          options={NOTE_TYPES}
          placeholder="Choose a type..."
          uppercase
          onChange={updateType}
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="pl-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
          Description
        </span>
        <input
          name="description"
          value={form.description}
          onChange={(event) => updateField('description', event.target.value)}
          className="glass-input rounded-xl px-3 py-2 text-sm"
        />
      </label>

      {form.fields.map((field, index) => {
        if (field.title === 'Meal type') {
          return (
            <label key={field.title} className="flex flex-col gap-1">
              <span className="pl-1 text-xs font-semibold uppercase tracking-wider text-slate-600">{field.title}</span>
              <GlassSelect
                name="meal-type"
                value={field.value}
                options={MEAL_TYPES}
                placeholder="Choose a meal type..."
                onChange={(value) => updateNoteField(index, value)}
              />
            </label>
          )
        }

        if (TIME_FIELDS.has(field.title)) {
          return (
            <label key={field.title} className="flex flex-col gap-1">
              <span className="pl-1 text-xs font-semibold uppercase tracking-wider text-slate-600">{field.title}</span>
              <input
                type="time"
                value={field.value ?? ''}
                onChange={(event) => updateNoteField(index, event.target.value)}
                className="glass-input rounded-xl px-3 py-2 text-sm"
              />
            </label>
          )
        }

        if (YES_NO_FIELDS.has(field.title)) {
          const selected = normalizeYesNo(field.value)
          return (
            <div key={field.title} role="group" aria-label={field.title} className="flex flex-col gap-1.5">
              <span className="pl-1 text-xs font-semibold uppercase tracking-wider text-slate-600">{field.title}</span>
              <div className="grid grid-cols-2 gap-2">
                {['Yes', 'No'].map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected === option}
                    onClick={() => updateNoteField(index, option)}
                    className={`glass-btn rounded-xl py-2 text-sm font-semibold ${
                      selected === option ? 'glass-btn-active' : ''
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )
        }

        return (
          <label key={field.title} className="flex flex-col gap-1">
            <span className="pl-1 text-xs font-semibold uppercase tracking-wider text-slate-600">{field.title}</span>
            <input
              value={field.value ?? ''}
              onChange={(event) => updateNoteField(index, event.target.value)}
              className="glass-input rounded-xl px-3 py-2 text-sm"
            />
          </label>
        )
      })}

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-300/60 bg-rose-500/12 px-3 py-2 text-xs font-medium text-rose-700"
        >
          {error}
        </p>
      )}

      <p className="pl-1 text-[11px] font-medium text-slate-500">
        <span aria-hidden="true" className="mr-0.5 text-rose-500">*</span>
        Required
      </p>

      <div className="mt-1 flex items-center">
        <div
          aria-hidden={Boolean(note && !hasChanges)}
          className={`save-btn-slot ${!note || hasChanges ? 'save-btn-slot-visible' : ''}`}
        >
          <button
            type="submit"
            disabled={Boolean(note && !hasChanges)}
            tabIndex={note && !hasChanges ? -1 : 0}
            className="glass-btn-primary w-full whitespace-nowrap rounded-full py-2 text-sm"
          >
            {note ? 'Save' : 'Create note'}
          </button>
        </div>
        {note && (
          <button
            type="button"
            onClick={() => deleteNote(token, note)}
            className={`glass-btn-danger delete-btn-slot whitespace-nowrap rounded-full px-4 py-2 text-sm ${
              !hasChanges ? 'delete-btn-slot-expanded' : ''
            }`}
          >
            Delete
          </button>
        )}
      </div>
    </form>
  )
}
