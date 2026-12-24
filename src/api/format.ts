export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'
  const isoDay = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (isoDay) return `${isoDay[3]}.${isoDay[2]}.${isoDay[1]}`
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('ru-RU')
}

export function freshnessLabel(value: string | null | undefined): string {
  if (!value) return 'нет сверки'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const now = new Date('2026-12-24T12:00:00')
  const hours = Math.round((now.getTime() - date.getTime()) / 36e5)
  if (hours < 1) return 'только что'
  if (hours < 24) return `${hours} ч назад`
  const days = Math.round(hours / 24)
  if (days === 1) return 'вчера'
  return `${days} дн назад`
}
