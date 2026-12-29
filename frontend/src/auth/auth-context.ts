import { createContext } from 'react'
import type { User } from '../api/types'

export interface AuthContextValue {
  user: User | null
  avatar: string | null
  login: (email: string, password: string) => Promise<User>
  logout: () => void
  setAvatar: (value: string | null) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
