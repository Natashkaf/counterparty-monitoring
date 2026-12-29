import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  defaultSettings,
  SettingsContext,
  type AppSettings,
  type SettingsContextValue,
  type ThemeMode,
} from './settings-context'

const STORAGE_KEY = 'kontragent-monitor-settings-v2'

function readStoredSettings(): AppSettings {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return defaultSettings
  try {
    return { ...defaultSettings, ...(JSON.parse(raw) as Partial<AppSettings>) }
  } catch {
    return defaultSettings
  }
}

function resolveTheme(theme: ThemeMode): 'light' | 'dark' {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return theme
}

function applySettings(settings: AppSettings) {
  const resolved = resolveTheme(settings.theme)
  document.documentElement.dataset.theme = resolved
  document.documentElement.dataset.compact = settings.compactTables ? 'true' : 'false'
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const stored = readStoredSettings()
    applySettings(stored)
    return stored
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    applySettings(settings)

    if (settings.theme !== 'system') return undefined

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applySettings(settings)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [settings])

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      setTheme(theme) {
        setSettings((current) => ({ ...current, theme }))
      },
      setCompactTables(compactTables) {
        setSettings((current) => ({ ...current, compactTables }))
      },
      setDefaultUnreadOnly(defaultUnreadOnly) {
        setSettings((current) => ({ ...current, defaultUnreadOnly }))
      },
      setAutoExpandSidebar(autoExpandSidebar) {
        setSettings((current) => ({ ...current, autoExpandSidebar }))
      },
    }),
    [settings],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
