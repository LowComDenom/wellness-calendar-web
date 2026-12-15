import { useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'

/**
 * Compact search input mounted in the top navigation bar.
 * Submitting navigates to `/search?q=...`, replacing the main view with similarity-ranked notes.
 *
 * @returns {import('react').JSX.Element} Search form element.
 */
export default function SearchBar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()

  const urlQuery = pathname === '/search' ? (searchParams.get('q') ?? '') : ''
  const [inputValue, setInputValue] = useState(urlQuery)
  const [lastSyncedUrlQuery, setLastSyncedUrlQuery] = useState(urlQuery)

  if (urlQuery !== lastSyncedUrlQuery) {
    setLastSyncedUrlQuery(urlQuery)
    setInputValue(urlQuery)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = inputValue.trim()
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search')
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="relative flex w-full max-w-xs items-center sm:w-52 md:w-64"
    >
      <input
        type="search"
        name="q"
        aria-label="Search notes"
        placeholder="Search notes..."
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
        className="glass-input rounded-full py-1.5 pl-3.5 pr-9 text-sm"
      />
      <button
        type="submit"
        aria-label="Submit search"
        className="absolute right-1.5 flex h-7 w-7 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-white/60 hover:text-indigo-700 cursor-pointer"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <circle cx="9" cy="9" r="6" />
          <path d="M13.5 13.5L17.5 17.5" />
        </svg>
      </button>
    </form>
  )
}
