import { useId, useState } from 'react'

import { Link, useNavigate } from 'react-router'

import useAccount from '../../context/useAccount'

/**
 * Registration screen that creates a new user account and navigates to `/calendar` on success.
 *
 * @returns {import('react').JSX.Element} Registration form card.
 */
export default function Register() {
  const { register } = useAccount()

  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')

  const usernameId = useId()
  const passwordId = useId()
  const nav = useNavigate()

  const updateField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleRegister = async (event) => {
    event.preventDefault()
    setError('')

    try {
      await register(form)
      nav('/calendar')
    } catch (e) {
      setError(e.message || 'Registration failed')
      console.error(e.message)
    }
  }

  return (
    <div className="mx-auto flex min-h-full max-w-md items-center justify-center py-8">
      <div className="glass-elevated w-full rounded-[2rem] p-7 sm:p-9">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Create account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Start tracking your daily wellness habits
          </p>
        </div>

        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={usernameId} className="pl-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
              Username
            </label>
            <input
              id={usernameId}
              type="text"
              name="username"
              placeholder="Username"
              value={form.username}
              className="glass-input rounded-2xl px-4 py-2.5 text-sm"
              onChange={(event) => updateField('username', event.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={passwordId} className="pl-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
              Password
            </label>
            <input
              id={passwordId}
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              className="glass-input rounded-2xl px-4 py-2.5 text-sm"
              onChange={(event) => updateField('password', event.target.value)}
              required
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-2xl border border-rose-300/60 bg-rose-500/12 px-4 py-2.5 text-sm font-medium text-rose-700"
            >
              {error}
            </p>
          )}

          <button type="submit" className="glass-btn-primary mt-2 rounded-full py-2.5 text-sm">
            Register
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-700 transition-colors hover:text-indigo-900">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
