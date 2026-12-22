import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getUnreadCount } from '../api/client'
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

  return (
    <section>
      <h1>Личный кабинет</h1>
      <Card>
        <p>ФИО: {user?.fullName}</p>
        <p>Email: {user?.email}</p>
        <p>Роль: {user?.role === 'admin' ? 'администратор' : 'сотрудник'}</p>
        <p>Непрочитанные изменения: {unreadQuery.data ?? '—'}</p>
      </Card>

      <div className="page-head">
        <Link className="button-link" to="/settings">
          Открыть настройки
        </Link>
        <Button type="button" variant="secondary" onClick={() => setConfirmLogout(true)}>
          Выйти
        </Button>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        title="Выйти из системы?"
        text="Сессия будет закрыта, для продолжения работы потребуется снова войти."
        confirmLabel="Выйти"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => {
          logout()
          navigate('/login')
        }}
      />
    </section>
  )
}
