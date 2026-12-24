import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getDashboard, getUnreadCount } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'

export function AccountPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [confirmLogout, setConfirmLogout] = useState(false)
  const unreadQuery = useQuery({
    queryKey: ['unread-count', user?.id],
    queryFn: getUnreadCount,
    enabled: Boolean(user),
  })
  const dashboardQuery = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Личный кабинет</h1>
          <p>Профиль, роль и зона ответственности по договорам.</p>
        </div>
      </div>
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

      <div className="page-head">
        <Link className="btn btn-secondary" to="/settings">
          Открыть настройки
        </Link>
        <Button type="button" variant="danger" onClick={() => setConfirmLogout(true)}>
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
