import type { CounterpartyStatus, Role, Severity, SyncStatus } from './types'

export const severityLabel: Record<Severity, string> = {
  critical: 'критично',
  high: 'высокий',
  low: 'низкий',
}

export const syncStatusLabel: Record<SyncStatus, string> = {
  ok: 'без изменений',
  changed: 'есть изменения',
  liquidated: 'ликвидировано',
  error: 'ошибка сверки',
}

export const roleLabel: Record<Role, string> = {
  employee: 'сотрудник',
  admin: 'администратор',
}

export const jobStatusLabel: Record<'running' | 'done' | 'error', string> = {
  running: 'выполняется',
  done: 'готово',
  error: 'ошибка',
}

export const liquidatedStatuses: CounterpartyStatus[] = [
  'Ликвидировано',
  'Прекратило деятельность',
  'В стадии ликвидации',
  'Банкротство',
]

export function isLiquidatedStatus(status: CounterpartyStatus | string): boolean {
  return liquidatedStatuses.includes(status as CounterpartyStatus)
}

export const CURRENT_MONTH = '2026-12'
