import { useQuery } from '@tanstack/react-query'
import {
  Bell,
  Building2,
  ClipboardList,
  FileUp,
  LayoutDashboard,
  Menu,
  ScrollText,
  Settings,
  Shield,
  UserRound,
  X,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { getNotifications, getUnreadCount, searchWorkspace } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { cn } from '../lib/cn'
import { useSettings } from '../settings/useSettings'
import { Logo } from './Logo'
import { SidebarToggle } from './SidebarToggle'

const sidebarEase = { duration: 0.4, ease: [0.45, 0.05, 0.25, 1] as const }
const labelEase = { duration: 0.26, ease: [0.4, 0, 0.2, 1] as const }
const LEAVE_DELAY_MS = 90

export function Layout() {
  const reduceMotion = useReducedMotion()
  const currentLabelEase = reduceMotion ? { duration: 0 } : labelEase
  const currentSidebarEase = reduceMotion ? { duration: 0 } : sidebarEase
  const { user, avatar } = useAuth()
  const { settings } = useSettings()
  const location = useLocation()
  const navigate = useNavigate()
  const [hovered, setHovered] = useState(false)
  const [layoutExpanded, setLayoutExpanded] = useState(false)
  const [manualOpen, setManualOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const leaveTimer = useRef<number | null>(null)
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 900px)').matches)
  const [search, setSearch] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [menuPath, setMenuPath] = useState(location.pathname)

  if (menuPath !== location.pathname) {
    setMenuPath(location.pathname)
    setMobileOpen(false)
    setNoticeOpen(false)
    setSearchOpen(false)
  }

  const unreadQuery = useQuery({
    queryKey: ['unread-count', user?.id],
    queryFn: getUnreadCount,
    enabled: Boolean(user),
  })
  const noticesQuery = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: getNotifications,
    enabled: Boolean(user) && noticeOpen,
  })
  const searchQuery = useQuery({
    queryKey: ['search', search],
    queryFn: () => searchWorkspace(search),
    enabled: search.trim().length >= 2,
  })

  useEffect(() => {
    return () => {
      if (leaveTimer.current != null) window.clearTimeout(leaveTimer.current)
    }
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(max-width: 900px)')
    function onChange() {
      setIsMobile(media.matches)
      if (!media.matches) setMobileOpen(false)
    }
    onChange()
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      const target = event.target as HTMLElement | null
      if (!target?.closest('.topbar-search, .notice-wrap, .search-results, .popover')) {
        setSearchOpen(false)
        setNoticeOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointer)
    return () => document.removeEventListener('mousedown', onPointer)
  }, [])

  const autoExpand = settings.autoExpandSidebar
  const expanded = isMobile ? mobileOpen : autoExpand ? hovered : manualOpen
  const showExpandedLayout = isMobile ? mobileOpen : autoExpand ? layoutExpanded : manualOpen
  const desktopWidth = expanded ? 300 : 60

  function clearLeaveTimer() {
    if (leaveTimer.current != null) {
      window.clearTimeout(leaveTimer.current)
      leaveTimer.current = null
    }
  }

  function handleSidebarEnter() {
    if (isMobile || !autoExpand) return
    clearLeaveTimer()
    setHovered(true)
    setLayoutExpanded(true)
  }

  function handleSidebarLeave() {
    if (isMobile || !autoExpand) return
    clearLeaveTimer()
    leaveTimer.current = window.setTimeout(() => {
      setHovered(false)
      leaveTimer.current = null
    }, LEAVE_DELAY_MS)
  }

  const workspaceLinks = [
    { to: '/', label: 'Дашборд', icon: LayoutDashboard, end: true },
    { to: '/contracts', label: 'Договоры', icon: ScrollText },
    { to: '/changes', label: 'Изменения', icon: ClipboardList },
    { to: '/reports/liquidated', label: 'Ликвидации', icon: Building2 },
    { to: '/reports', label: 'Отчёты', icon: ClipboardList, end: true },
    { to: '/notifications', label: 'Уведомления', icon: Bell },
    { to: '/uploads', label: 'Загрузка', icon: FileUp },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Администрирование', icon: Shield }] : []),
  ]

  const accountLinks = [
    { to: '/account', label: 'Кабинет', icon: UserRound },
    { to: '/settings', label: 'Настройки', icon: Settings },
  ]

  function renderLinks(links: typeof workspaceLinks) {
    return links.map((link) => {
      const Icon = link.icon
      return (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          title={link.label}
        >
          <Icon size={18} aria-hidden="true" />
          <motion.span
            className="nav-label"
            animate={{
              opacity: expanded ? 1 : 0,
              x: expanded ? 0 : -6,
            }}
            transition={currentLabelEase}
          >
            <span className="nav-label-text">{link.label}</span>
          </motion.span>
        </NavLink>
      )
    })
  }

  return (
    <div
      className={cn(
        'app-shell',
        showExpandedLayout && !isMobile && 'expanded',
        !showExpandedLayout && 'collapsed',
      )}
      style={{ ['--sidebar-current' as string]: isMobile ? '0px' : `${desktopWidth}px` }}
    >
      {mobileOpen ? (
        <button
          type="button"
          className="drawer-backdrop open"
          aria-label="Закрыть меню"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}
      <motion.aside
        id="app-sidebar"
        className={cn(
          'sidebar',
          mobileOpen && 'open',
          showExpandedLayout && 'expanded',
          expanded && 'labels-visible',
        )}
        initial={false}
        animate={
          isMobile
            ? { x: mobileOpen ? 0 : '-105%', width: '100%' }
            : { x: 0, width: desktopWidth }
        }
        transition={currentSidebarEase}
        onMouseEnter={handleSidebarEnter}
        onMouseLeave={handleSidebarLeave}
        onAnimationComplete={() => {
          if (!isMobile && autoExpand && !hovered) setLayoutExpanded(false)
        }}
      >
        <div className="sidebar-head">
          <Logo />
          {isMobile ? (
            <button
              type="button"
              className="icon-btn"
              aria-label="Закрыть меню"
              onClick={() => setMobileOpen(false)}
            >
              <X size={16} />
            </button>
          ) : null}
        </div>
        <nav className="nav-list" aria-label="Основные разделы">
          <motion.p
            className="nav-section"
            animate={{
              opacity: expanded ? 1 : 0,
              height: showExpandedLayout ? 'auto' : 0,
              marginTop: showExpandedLayout ? 10 : 0,
              marginBottom: showExpandedLayout ? 4 : 0,
            }}
            transition={currentLabelEase}
          >
            Рабочее пространство
          </motion.p>
          {renderLinks(workspaceLinks)}
          <motion.p
            className="nav-section"
            animate={{
              opacity: expanded ? 1 : 0,
              height: showExpandedLayout ? 'auto' : 0,
              marginTop: showExpandedLayout ? 10 : 0,
              marginBottom: showExpandedLayout ? 4 : 0,
            }}
            transition={currentLabelEase}
          >
            Аккаунт
          </motion.p>
          {renderLinks(accountLinks)}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar">
              {avatar ? <img src={avatar} alt="" /> : user?.fullName.slice(0, 1)}
            </div>
            <motion.div
              className="sidebar-user-meta"
              animate={{ opacity: expanded ? 1 : 0, x: expanded ? 0 : -6 }}
              transition={currentLabelEase}
            >
              <strong>{user?.fullName}</strong>
              <div className="hint">{user?.role === 'admin' ? 'администратор' : 'сотрудник'}</div>
            </motion.div>
          </div>
          {!isMobile && !autoExpand ? (
            <SidebarToggle open={manualOpen} onToggle={() => setManualOpen((value) => !value)} />
          ) : null}
        </div>
      </motion.aside>

      <div className="workspace">
        <header className="topbar">
          {isMobile ? (
            <button
              type="button"
              className="icon-btn menu-btn"
              aria-label="Открыть меню"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={16} />
            </button>
          ) : null}
          <div className="topbar-search">
            <label className="field">
              <span className="file-input">Поиск</span>
              <input
                className="search-input"
                value={search}
                placeholder="Договор, ИНН, контрагент"
                onChange={(event) => {
                  setSearch(event.target.value)
                  setSearchOpen(true)
                }}
                onFocus={() => {
                  setSearchOpen(true)
                  setNoticeOpen(false)
                }}
              />
            </label>
            {searchOpen && search.trim().length >= 2 ? (
              <div className="popover search-results">
                {searchQuery.data?.length === 0 ? <p className="hint">Ничего не найдено</p> : null}
                {searchQuery.data?.map((hit) => (
                  <button
                    key={`${hit.kind}-${hit.id}`}
                    type="button"
                    onClick={() => {
                      navigate(hit.path)
                      setSearch('')
                      setSearchOpen(false)
                    }}
                  >
                    <strong>{hit.title}</strong>
                    <span className="hint">{hit.subtitle}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <div className="topbar-actions">
            <div className="notice-wrap">
              <button
                type="button"
                className="icon-btn"
                aria-label="Уведомления"
                onClick={() => {
                  setNoticeOpen((value) => !value)
                  setSearchOpen(false)
                }}
              >
                <Bell size={16} />
                {(unreadQuery.data ?? 0) > 0 ? (
                  <span className="badge-count">{unreadQuery.data}</span>
                ) : null}
              </button>
              {noticeOpen ? (
                <div className="popover">
                  {(noticesQuery.data ?? []).slice(0, 5).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="notice-item"
                      onClick={() => navigate('/notifications')}
                    >
                      <strong>{item.title}</strong>
                      <span className="hint">{item.body}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => navigate('/notifications')}
                  >
                    Все уведомления
                  </button>
                </div>
              ) : null}
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label="Профиль"
              onClick={() => navigate('/account')}
            >
              {avatar ? <img className="topbar-avatar" src={avatar} alt="" /> : <UserRound size={16} />}
            </button>
          </div>
        </header>
        <main className="main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
