import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../auth/useAuth'

export function RequireAuth() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}

export function RequireAdmin() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/changes" replace />
  return <Outlet />
}
