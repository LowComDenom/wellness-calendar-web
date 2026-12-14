import {
  useState,
  useCallback, useMemo
} from 'react'

import UserDataContext from './UserDataContext'

import API from '../utils/api'

/**
 * Provides authenticated user notes state (`notes`, `dateNotes`, `selectedNote`, `error`)
 * and CRUD methods (`fetchAllNotes`, `fetchDateNotes`, `fetchNote`, `newNote`, `patchNote`, `deleteNote`).
 *
 * @param {{ children: import('react').ReactNode }} props - Component props.
 * @returns {import('react').JSX.Element} Context provider wrapping descendant components.
 */
export function UserDataProvider({ children }) {
  const [notes, setNotes] = useState([])
  const [selectedNote, setNote] = useState(null)
  const [dateNotes, setDateNotes] = useState([])
  const [error, setError] = useState('')

  const fetchAllNotes = useCallback(async (token) => {
    try {
      const res = await fetch(API + '/notes', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token
        }
      })

      const body = await res.text()

      if (!res.ok) {
        throw new Error(body)
      }

      const result = JSON.parse(body)

      setNotes(result)
      return result
    } catch (e) {
      console.error(e)
      setNotes([])
      return []
    }
  }, [])

  const fetchDateNotes = useCallback(async (token, date) => {
    try {
      const res = await fetch(API + '/notes/by-date/' + date, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token
        }
      })

      const body = await res.text()

      if (!res.ok) {
        throw new Error(body)
      }

      const result = JSON.parse(body)

      setDateNotes(result)
    } catch (e) {
      console.error(e)
      setDateNotes([])
    }
  }, [])

  const fetchNote = useCallback(async (token, id) => {
    try {
      const res = await fetch(API + '/notes/by-id/' + id, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token
        }
      })

      const body = await res.text()

      if (!res.ok) {
        throw new Error(body)
      }

      const result = JSON.parse(body)

      setNote(result)
    } catch (e) {
      console.error(e)
      setNote({})
    }
  }, [])

  const newNote = useCallback(async (token, note) => {
    if (!token) throw Error("You aren't logged in.")

    const res = await fetch(API + '/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token
      },
      body: JSON.stringify(note)
    })

    const body = await res.text()

    if (!res.ok) {
      throw new Error(body)
    }

    await fetchAllNotes(token)
    await fetchDateNotes(token, note.date)
  }, [fetchAllNotes, fetchDateNotes])

  const patchNote = useCallback(async (token, note) => {
    if (!token) throw Error("You aren't logged in.")

    const res = await fetch(API + '/notes/by-id/' + note.id, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token
      },
      body: JSON.stringify(note)
    })

    const body = await res.text()

    if (!res.ok) {
      throw new Error(body)
    }

    await fetchAllNotes(token)
    await fetchDateNotes(token, note.date)
    if (note.date !== selectedNote.date)
      await fetchDateNotes(token, selectedNote.date)
    await fetchNote(token, note.id)
  }, [selectedNote, fetchNote, fetchAllNotes, fetchDateNotes])

  const deleteNote = useCallback(async (token, note) => {
    if (!token) throw Error("You aren't logged in.")

    const res = await fetch(API + '/notes/by-id/' + note.id, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + token }
    })

    const body = await res.text()

    if (!res.ok) {
      throw new Error(body)
    }

    setNote(null)
    await fetchAllNotes(token)
    await fetchDateNotes(token, note.date)
  }, [fetchAllNotes, fetchDateNotes])

  const value = useMemo(() =>
    ({ notes, setNotes, dateNotes, setDateNotes, selectedNote, setNote, fetchAllNotes, fetchDateNotes, fetchNote, newNote, patchNote, deleteNote, error, setError }),
    [notes, setNotes, dateNotes, setDateNotes, selectedNote, setNote, fetchAllNotes, fetchDateNotes, fetchNote, newNote, patchNote, deleteNote, error, setError]
  )
  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>
}
