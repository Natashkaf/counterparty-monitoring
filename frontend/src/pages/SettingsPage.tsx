import { useState } from 'react'
import { resetDemoData } from '../api/client'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { ExpandableTabs } from '../components/ui/ExpandableTabs'
import { PageHeader } from '../components/PageHeader'
import { Monitor, Moon, Sun } from 'lucide-react'
import { useSettings } from '../settings/useSettings'
import type { ThemeMode } from '../settings/settings-context'
import { useToast } from '../notifications/toast-context'
import { useQueryClient } from '@tanstack/react-query'

const themeOptions: Array<{ id: ThemeMode; label: string; icon: typeof Moon }> = [
  { id: 'dark', label: 'Тёмная', icon: Moon },
  { id: 'light', label: 'Светлая', icon: Sun },
  { id: 'system', label: 'Как в системе', icon: Monitor },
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
    <div className="card setting-row">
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
    </div>
  )
}

export function SettingsPage() {
  const { settings, setTheme, setCompactTables, setDefaultUnreadOnly, setAutoExpandSidebar } = useSettings()
  const [confirmReset, setConfirmReset] = useState(false)
  const toast = useToast()
  const queryClient = useQueryClient()

  return (
    <section className="page">
      <PageHeader description="Тема, плотность таблиц, боковая панель и демонстрационные данные." />

      <Card>
        <p className="setting-title">Тема</p>
        <p className="muted">По умолчанию используется тёмная тема.</p>
        <ExpandableTabs
          ariaLabel="Тема оформления"
          value={settings.theme}
          onChange={setTheme}
          tabs={themeOptions}
        />
      </Card>

      <SettingSwitch
        checked={settings.compactTables}
        label="Компактные таблицы"
        hint="Уменьшает отступы в таблицах договоров, отчётов и администрирования."
        onChange={setCompactTables}
      />

      <SettingSwitch
        checked={settings.defaultUnreadOnly}
        label="Только непрочитанные"
        hint="При открытии ленты сразу показывать только непрочитанные изменения."
        onChange={setDefaultUnreadOnly}
      />

      <SettingSwitch
        checked={settings.autoExpandSidebar}
        label="Автоматическое раскрытие боковой панели"
        hint="Если выключено, боковая панель открывается и закрывается кнопкой внутри боковой панели."
        onChange={setAutoExpandSidebar}
      />

      <Card>
        <h2>Демо-данные</h2>
        <p className="muted">Сбрасывает локальное хранилище к исходному демонстрационному набору.</p>
        <Button type="button" variant="danger" onClick={() => setConfirmReset(true)}>
          Сбросить демо-данные
        </Button>
      </Card>

      <ConfirmDialog
        open={confirmReset}
        title="Сбросить демо-данные?"
        text="Все локальные изменения договоров, уведомлений и сверок будут удалены."
        confirmLabel="Сбросить"
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={async () => {
          resetDemoData()
          setConfirmReset(false)
          await queryClient.invalidateQueries()
          toast.push('Демо-данные восстановлены', 'success')
        }}
      />
    </section>
  )
}
