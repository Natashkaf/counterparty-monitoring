import { createContext } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'

export interface AppSettings {
  theme: ThemeMode
  compactTables: boolean
  defaultUnreadOnly: boolean
}

export interface SettingsContextValue {
  settings: AppSettings
  setTheme: (theme: ThemeMode) => void
  setCompactTables: (value: boolean) => void
  setDefaultUnreadOnly: (value: boolean) => void
}

export const defaultSettings: AppSettings = {
  theme: 'light',
  compactTables: false,
  defaultUnreadOnly: false,
}

export const SettingsContext = createContext<SettingsContextValue | null>(null)
