import { Card } from '../components/ui/Card'
import { useSettings } from '../settings/useSettings'
import type { ThemeMode } from '../settings/settings-context'

const themeOptions: Array<{ value: ThemeMode; label: string }> = [
  { value: 'light', label: 'Светлая' },
  { value: 'dark', label: 'Тёмная' },
  { value: 'system', label: 'Как в системе' },
]

function SettingSwitch({
  checked,
  label,
  hint,
  onChange,
}: {
  checked: boolean
  label: string
  hint: string
  onChange: (value: boolean) => void
}) {
  return (
    <Card className="setting-row">
      <div>
        <p className="setting-title">{label}</p>
        <p className="muted">{hint}</p>
      </div>
      <button
        type="button"
        className={checked ? 'switch active' : 'switch'}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </Card>
  )
}

export function SettingsPage() {
  const { settings, setTheme, setCompactTables, setDefaultUnreadOnly } = useSettings()

  return (
    <section>
      <h1>Настройки</h1>

      <Card>
        <p className="setting-title">Тема</p>
        <p className="muted">Выберите светлую, тёмную тему или оформление как в системе.</p>
        <div className="segmented" role="group" aria-label="Тема оформления">
          {themeOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={settings.theme === option.value ? 'active' : ''}
              aria-pressed={settings.theme === option.value}
              onClick={() => setTheme(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </Card>

      <SettingSwitch
        checked={settings.compactTables}
        label="Компактные таблицы"
        hint="Уменьшает отступы в таблицах договоров, отчётов и админки."
        onChange={setCompactTables}
      />

      <SettingSwitch
        checked={settings.defaultUnreadOnly}
        label="Только непрочитанные"
        hint="При открытии ленты сразу показывать только непрочитанные изменения."
        onChange={setDefaultUnreadOnly}
      />
    </section>
  )
}
