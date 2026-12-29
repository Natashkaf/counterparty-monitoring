import { useMemo, useState, type ReactNode } from 'react'
import { login as loginRequest } from '../api/client'
import type { User } from '../api/types'
import { AuthContext, type AuthContextValue } from './auth-context'

const STORAGE_KEY = 'kontragent-monitor-user'

function avatarKey(userId: string) {
  return `kontragent-monitor-avatar-${userId}`
}

function readStoredUser(): User | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

function readAvatar(userId: string | undefined) {
  if (!userId) return null
  return localStorage.getItem(avatarKey(userId))
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readStoredUser())
  const [avatar, setAvatarState] = useState<string | null>(() => readAvatar(readStoredUser()?.id))

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      avatar,
      async login(email, password) {
        const nextUser = await loginRequest(email, password)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
        setUser(nextUser)
        setAvatarState(readAvatar(nextUser.id))
        return nextUser
      },
      logout() {
        localStorage.removeItem(STORAGE_KEY)
        setUser(null)
        setAvatarState(null)
      },
      setAvatar(next) {
        if (!user) return
        if (next) localStorage.setItem(avatarKey(user.id), next)
        else localStorage.removeItem(avatarKey(user.id))
        setAvatarState(next)
      },
    }),
    [user, avatar],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
