import { useContext } from 'react'

import AccountContext from './AccountContext'

/**
 * Returns the current authentication context value (`token`, `login`, `logout`, `register`).
 *
 * @returns {{ token: string | null, login: (cred: { username: string, password: string }) => Promise<void>, logout: () => void, register: (cred: { username: string, password: string }) => Promise<void> }}
 * @throws {Error} When called outside an `AccountProvider`.
 */
export default function useAccount() {
  const context = useContext(AccountContext)
  if (context === null) throw new Error('Context must be used within its provider')
  return context
}
