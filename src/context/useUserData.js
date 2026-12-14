import { useContext } from 'react'

import UserDataContext from './UserDataContext'

/**
 * Returns the current notes data and CRUD context value.
 *
 * @returns {object} Notes state, setters, and API helper functions from `UserDataProvider`.
 * @throws {Error} When called outside a `UserDataProvider`.
 */
export default function useUserData() {
  const context = useContext(UserDataContext)
  if (context === null) throw new Error('Context must be used within its provider')
  return context
}