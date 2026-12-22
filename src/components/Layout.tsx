import { useQuery } from '@tanstack/react-query'
import {
  Bell,
  Building2,
  ClipboardList,
  FileUp,
  LayoutDashboard,
  ScrollText,
  Settings,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { getUnreadCount } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { Wave } from './Wave'

interface NavGroup {
  id: string
  title: string
  links: Array<{ to: string; label: string }>
}

const quickIcons = {
  '/changes': Bell,
  '/reports/liquidated': Building2,
  '/contracts': ScrollText,
  '/summaries': ClipboardList,
  '/uploads': FileUp,
  '/admin': LayoutDashboard,
  '/account': UserRound,
  '/settings': Settings,
} as const

export function Layout() {
  const { user } = useAuth()
  const location = useLocation()
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const unreadQuery = useQuery({
    queryKey: ['unread-count', user?.id],
    queryFn: getUnreadCount,
    enabled: Boolean(user),
  })

  const groups: NavGroup[] = [
    {
      id: 'monitor',
      title: 'Мониторинг',
      links: [
        { to: '/changes', label: 'Мои изменения' },
        { to: '/reports/liquidated', label: 'Ликвидации за месяц' },
        { to: '/summaries', label: 'Сводки' },
      ],
    },
    {
      id: 'contracts',
      title: 'Договоры',
      links: [
        { to: '/contracts', label: 'Мои договоры' },
        { to: '/uploads', label: 'Загрузка' },
      ],
    },
    ...(user?.role === 'admin'
      ? [
          {
            id: 'admin',
            title: 'Управление',
            links: [{ to: '/admin', label: 'Обзор' }],
          },
        ]
      : []),
    {
      id: 'account',
      title: 'Кабинет',
      links: [
        { to: '/account', label: 'Личный кабинет' },
        { to: '/settings', label: 'Настройки' },
      ],
    },
  ]

  const quickLinks = [
    { to: '/changes', label: 'Изменения' },
    { to: '/reports/liquidated', label: 'Ликвидации' },
    { to: '/contracts', label: 'Договоры' },
    { to: '/summaries', label: 'Сводки' },
    { to: '/uploads', label: 'Загрузка' },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Обзор' }] : []),
    { to: '/account', label: 'Кабинет' },
    { to: '/settings', label: 'Настройки' },
  ]

  return (
    <div className="app-shell">
      <header className="site-header">
        <div>
          <p className="brand">
            Контрагент.<span>Монитор</span>
          </p>
          <p className="header-meta">
            {user?.fullName} · {user?.role === 'admin' ? 'администратор' : 'сотрудник'}
          </p>
        </div>

        <nav className="nav-groups" aria-label="Основные разделы">
          {groups.map((group) => {
            const expanded = openGroup === group.id
            const active =
              group.links.some((link) => location.pathname.startsWith(link.to)) ||
              (group.id === 'contracts' && location.pathname.startsWith('/counterparties'))
            return (
              <div key={group.id} className="nav-group">
                <button
                  type="button"
                  className={active ? 'nav-group-toggle active' : 'nav-group-toggle'}
                  aria-expanded={expanded}
                  onClick={() =>
                    setOpenGroup((current) => (current === group.id ? null : group.id))
                  }
                >
                  {group.title}
                </button>
                {expanded ? (
                  <div className="nav-group-panel">
                    {group.links.map((link) => (
                      <NavLink
                        key={link.to}
                        to={link.to}
                        onClick={() => setOpenGroup(null)}
                      >
                        {link.label}
                      </NavLink>
                    ))}
                  </div>
                ) : null}
              </div>
            )
          })}
        </nav>
      </header>

      <section className="page-hero">
        <h1>Следите за своими договорами</h1>
        <p>
          Непрочитанные изменения: {unreadQuery.data ?? '—'}. Сначала откройте ленту или
          отчёт по ликвидациям за текущий месяц.
        </p>
      </section>
      <Wave />

      <nav className="quick-access" aria-label="Быстрый доступ">
        {quickLinks.map((link) => {
          const Icon = quickIcons[link.to as keyof typeof quickIcons]
          return (
            <NavLink key={link.to} to={link.to}>
              {Icon ? <Icon size={18} aria-hidden="true" /> : null}
              {link.label}
            </NavLink>
          )
        })}
      </nav>

      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
