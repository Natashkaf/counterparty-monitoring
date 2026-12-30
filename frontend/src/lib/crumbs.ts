export interface Crumb {
  label: string
  to?: string
}

export function crumbsForPath(pathname: string, currentLabel?: string): Crumb[] {
  if (pathname.startsWith('/counterparties/')) {
    return [
      { label: 'Дашборд', to: '/' },
      { label: 'Договоры', to: '/contracts' },
      { label: currentLabel ?? 'Контрагент' },
    ]
  }

  const labels: Record<string, string> = {
    '/': 'Дашборд',
    '/changes': 'Изменения',
    '/contracts': 'Договоры',
    '/reports/liquidated': 'Ликвидации',
    '/reports': 'Отчёты',
    '/summaries': 'Отчёты',
    '/notifications': 'Уведомления',
    '/uploads': 'Загрузка',
    '/account': 'Кабинет',
    '/settings': 'Настройки',
    '/admin': 'Администрирование',
  }

  const current = labels[pathname] ?? 'Раздел'
  if (pathname === '/') return [{ label: current }]
  if (pathname === '/reports/liquidated') {
    return [
      { label: 'Дашборд', to: '/' },
      { label: 'Отчёты', to: '/reports' },
      { label: current },
    ]
  }
  if (pathname === '/account' || pathname === '/settings' || pathname === '/admin') {
    return [{ label: 'Дашборд', to: '/' }, { label: current }]
  }
  return [{ label: 'Дашборд', to: '/' }, { label: current }]
}
