import { Link, NavLink } from 'react-router'

import useAccount from '../../context/useAccount'
import SearchBar from '../search/SearchBar'

/**
 * Auth-aware top navigation bar displaying links for Home, Calendar, Timeline, a note search bar,
 * Sign In, Register, and Log out.
 *
 * @returns {import('react').JSX.Element} Header navigation element.
 */
export function TopBar() {
  const { token, logout } = useAccount()

  return (
    <header className="relative z-30 shrink-0 px-4 pb-1 pt-3 sm:px-6">
      <nav className="glass-elevated mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2.5 rounded-3xl px-4 py-2 sm:flex-nowrap sm:rounded-full sm:px-6">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-tight text-slate-900 sm:text-base"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/85 via-violet-500/80 to-teal-400/85 text-white shadow-sm ring-1 ring-white/70">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="17" rx="4" />
              <path d="M8 2v4M16 2v4M3 10h18" />
            </svg>
          </span>
          <span className="hidden md:inline">Wellness Calendar</span>
        </Link>

        {token && <SearchBar />}

        <div className="flex shrink-0 items-center gap-2">
          <NavButton to="/" end>Home</NavButton>
          {token ? (
            <>
              <NavButton to="/calendar">Calendar</NavButton>
              <NavButton to="/timeline">Timeline</NavButton>
              <button
                type="button"
                onClick={() => logout()}
                className="glass-btn rounded-full px-3.5 py-1.5 text-sm font-medium"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavButton to="/login">Sign In</NavButton>
              <NavButton to="/register">Register</NavButton>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

/**
 * Styled navigation pill link that highlights when its route is active.
 *
 * @param {{ to: string, end?: boolean, children: import('react').ReactNode }} props - Component props.
 * @returns {import('react').JSX.Element} NavLink button.
 */
function NavButton({ to, end = false, children }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `glass-btn rounded-full px-3.5 py-1.5 text-sm font-medium ${isActive ? 'glass-btn-active' : ''}`
      }
    >
      {children}
    </NavLink>
  )
}

/**
 * Footer bar displaying the GitHub repository link and application version.
 *
 * @returns {import('react').JSX.Element} Footer element.
 */
export function Footer() {
  return (
    <footer className="relative z-30 shrink-0 px-4 pb-3 pt-1 sm:px-6">
      <div className="glass-surface mx-auto flex max-w-5xl items-center justify-between rounded-full px-5 py-2 text-xs text-slate-600 sm:text-sm">
        <FootLink href="https://github.com/LowComDenom/wellness-calendar">GitHub</FootLink>
        <p className="font-medium text-slate-600">Version 0.2</p>
      </div>
    </footer>
  )
}

/**
 * External anchor link styled for the footer bar.
 *
 * @param {{ href: string, children: import('react').ReactNode }} props - Component props.
 * @returns {import('react').JSX.Element} External link element.
 */
function FootLink({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-medium text-slate-700 transition-colors hover:text-indigo-700"
    >
      {children}
    </a>
  )
}
