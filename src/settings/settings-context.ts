import { createContext } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'

export interface AppSettings {
  theme: ThemeMode
  compactTables: boolean
  defaultUnreadOnly: boolean
  autoExpandSidebar: boolean
}

export interface SettingsContextValue {
  settings: AppSettings
  setTheme: (theme: ThemeMode) => void
  setCompactTables: (value: boolean) => void
  setDefaultUnreadOnly: (value: boolean) => void
  setAutoExpandSidebar: (value: boolean) => void
}

export const defaultSettings: AppSettings = {
  theme: 'dark',
  compactTables: false,
  defaultUnreadOnly: false,
  autoExpandSidebar: true,
}

export const SettingsContext = createContext<SettingsContextValue | null>(null)
