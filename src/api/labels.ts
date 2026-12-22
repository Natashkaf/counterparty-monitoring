import type { CounterpartyStatus, Severity, SyncStatus } from './types'

export const severityLabel: Record<Severity, string> = {
  critical: 'критично',
  high: 'высокий',
  low: 'низкий',
}

export const syncStatusLabel: Record<SyncStatus, string> = {
  ok: 'ok',
  changed: 'изменилось',
  liquidated: 'ликвидировано',
  error: 'ошибка сверки',
}

export const liquidatedStatuses: CounterpartyStatus[] = [
  'Ликвидировано',
  'Прекратило деятельность',
  'В стадии ликвидации',
  'Банкротство',
]

export function isLiquidatedStatus(status: CounterpartyStatus): boolean {
  return liquidatedStatuses.includes(status)
}
