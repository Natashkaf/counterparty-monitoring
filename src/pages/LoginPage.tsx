import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { ParticleField } from '../components/ParticleField'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('ivanov@demo.local')
  const [password, setPassword] = useState('demo')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/changes'} replace />
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setError('')
    try {
      const nextUser = await login(email, password)
      navigate(nextUser.role === 'admin' ? '/admin' : '/changes')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка входа')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="login-page">
      <ParticleField />
      <div className="login-stage">
        <Card className="login-box">
          <form onSubmit={onSubmit}>
            <p className="brand login-brand">
              Контрагент.<span>Монитор</span>
            </p>
            <h1>Вход</h1>
            <label>
              Email
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
              />
            </label>
            <label>
              Пароль
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
              />
            </label>
            {error ? <p className="state-error">{error}</p> : null}
            <Button type="submit" disabled={pending}>
              {pending ? 'Входим...' : 'Войти'}
            </Button>
            <ul className="demo-list">
              <li>Демо-доступ, пароль demo</li>
              <li>ivanov@demo.local — сотрудник</li>
              <li>petrova@demo.local — сотрудник</li>
              <li>admin@demo.local — администратор</li>
            </ul>
          </form>
        </Card>
      </div>
    </div>
  )
}
