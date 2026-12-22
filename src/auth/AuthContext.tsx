import { useMemo, useState, type ReactNode } from 'react'
import { login as loginRequest } from '../api/client'
import type { User } from '../api/types'
import { AuthContext, type AuthContextValue } from './auth-context'

const STORAGE_KEY = 'kontragent-monitor-user'

function readStoredUser(): User | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readStoredUser())

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      async login(email, password) {
        const nextUser = await loginRequest(email, password)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
        setUser(nextUser)
        return nextUser
      },
      logout() {
        localStorage.removeItem(STORAGE_KEY)
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
