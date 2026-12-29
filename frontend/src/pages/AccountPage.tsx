import { useQuery } from '@tanstack/react-query'
import { Camera, LogOut, Settings, Bell } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getDashboard, getUnreadCount } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { PageHeader } from '../components/PageHeader'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { LoadingState } from '../components/UiState'

export function AccountPage() {
  const { user, avatar, logout, setAvatar } = useAuth()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const unreadQuery = useQuery({
    queryKey: ['unread-count', user?.id],
    queryFn: getUnreadCount,
    enabled: Boolean(user),
  })
  const dashboardQuery = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })

  function onPickAvatar(file: File | undefined) {
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setAvatar(reader.result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <section className="page account-page">
      <PageHeader description="Профиль, роль и зона ответственности по договорам." />

      <Card className="account-card">
        <div className="account-hero">
          <button
            type="button"
            className="account-avatar-btn"
            onClick={() => fileRef.current?.click()}
            aria-label="Сменить аватар"
          >
            <span className="account-avatar">
              {avatar ? <img src={avatar} alt="" /> : user?.fullName.slice(0, 1)}
            </span>
            <span className="account-avatar-edit">
              <Camera size={14} aria-hidden="true" />
            </span>
          </button>
          <input
            ref={fileRef}
            className="file-input"
            type="file"
            accept="image/*"
            onChange={(event) => {
              onPickAvatar(event.target.files?.[0])
              event.target.value = ''
            }}
          />
          <div className="account-hero-copy">
            <h2>{user?.fullName}</h2>
            <p className="muted">{user?.email}</p>
            <p className="hint">{user?.role === 'admin' ? 'администратор' : 'сотрудник'}</p>
          </div>
          {avatar ? (
            <Button type="button" variant="secondary" onClick={() => setAvatar(null)}>
              Убрать фото
            </Button>
          ) : (
            <Button type="button" variant="secondary" onClick={() => fileRef.current?.click()}>
              Сменить аватар
            </Button>
          )}
        </div>

        <div className="account-tiles">
          <Link to="/settings" className="account-tile">
            <Settings size={18} aria-hidden="true" />
            <span>Настройки</span>
          </Link>
          <Link to="/notifications" className="account-tile">
            <Bell size={18} aria-hidden="true" />
            <span>Уведомления</span>
          </Link>
        </div>
      </Card>

      {dashboardQuery.isLoading || unreadQuery.isLoading ? <LoadingState variant="card" /> : null}

      <Card>
        <div className="req-grid">
          <div>
            <span>ФИО</span>
            <strong>{user?.fullName}</strong>
          </div>
          <div>
            <span>Email</span>
            <strong>{user?.email}</strong>
          </div>
          <div>
            <span>Роль</span>
            <strong>{user?.role === 'admin' ? 'администратор' : 'сотрудник'}</strong>
          </div>
          <div>
            <span>Непрочитанные уведомления</span>
            <strong>{unreadQuery.data ?? '—'}</strong>
          </div>
          <div>
            <span>Договоры в зоне ответственности</span>
            <strong>{dashboardQuery.data?.contractsTotal ?? '—'}</strong>
          </div>
        </div>
      </Card>

      <div className="account-logout">
        <Button type="button" variant="danger" onClick={() => setConfirmLogout(true)}>
          <LogOut size={16} aria-hidden="true" />
          Выйти
        </Button>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        title="Выйти из системы?"
        text="Сессия будет закрыта, для продолжения работы потребуется снова войти."
        confirmLabel="Выйти"
        danger
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => {
          logout()
          navigate('/login')
        }}
      />
    </section>
  )
}
