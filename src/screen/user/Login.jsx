import { useId, useState } from 'react'

import { Link, useNavigate } from 'react-router'

import useAccount from '../../context/useAccount'

/**
 * Sign-in screen that authenticates existing users and navigates to `/calendar` on success.
 *
 * @returns {import('react').JSX.Element} Login form card.
 */
export default function Login() {
  const { login } = useAccount()

  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')

  const usernameId = useId()
  const passwordId = useId()
  const nav = useNavigate()

  const updateField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    setError('')

    try {
      await login(form)
      nav('/calendar')
    } catch (e) {
      setError(e.message || 'Login failed')
      console.error(e.message)
    }
  }

  return (
    <div className="mx-auto flex min-h-full max-w-md items-center justify-center py-8">
      <div className="glass-elevated w-full rounded-[2rem] p-7 sm:p-9">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Sign in to view your wellness calendar
          </p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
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
            Log In
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          New here?{' '}
          <Link to="/register" className="font-semibold text-indigo-700 transition-colors hover:text-indigo-900">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
