import { useState } from 'react'

import { useNavigate } from 'react-router'

import useAccount from '../../context/useAccount'

export default function Register() {
  const { register } = useAccount()

  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')

  let nav = useNavigate()

  const updateField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleRegister = async (event) => {
    event.preventDefault()
    setError('')

    try {
      await register(form)
      nav("/calendar")
    } catch (e) {
      setError(e.message || 'Registration failed' )
      console.error(e.message)
    }
  }

  return (
    <div className="flex flex-col items-center m-1">
      <form onSubmit={handleRegister} className="bg-gray-300 flex flex-col gap-2 p-2">
        <label>
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={form.username}
            className="bg-gray-100 text-black p-1"
            onChange={(event) => updateField('username', event.target.value)}
            required />
        </label>
        <label>
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            className="bg-gray-100 text-black p-1"
            onChange={(event) => updateField('password', event.target.value)}
            required />
        </label>
        <button className="bg-gray-100 border border-gray-300 rounded-md">Register</button>
      </form>

      {error && <p role='alert' className='text-red-400'>{error}</p>}
    </div>
  )
}
