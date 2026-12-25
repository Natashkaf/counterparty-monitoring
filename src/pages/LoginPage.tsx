import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { LoginBackground } from '../components/LoginBackground'
import { Logo } from '../components/Logo'
import { Button } from '../components/ui/Button'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('ivanov@demo.local')
  const [password, setPassword] = useState('demo')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  if (user) {
    return <Navigate to="/" replace />
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setError('')
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка входа')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="login-page">
      <LoginBackground />
      <div className="login-bg-scrim" aria-hidden="true" />
      <section className="login-hero">
        <div className="login-hero-panel">
          <div className="login-brand">
            <Logo to="" size="xl" showWordmark={false} />
            <p className="wordmark login-wordmark">CONTRAGENT</p>
          </div>
        </div>
      </section>
      <section className="login-panel">
        <div className="login-card">
          <h1>Вход в систему</h1>
          <p className="muted">Войдите, чтобы открыть договоры, ленту изменений и уведомления.</p>
          <form onSubmit={onSubmit}>
            <label className="field">
              Email
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
              />
            </label>
            <label className="field">
              Пароль
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
              />
            </label>
            {error ? <p className="state state-error">{error}</p> : null}
            <Button type="submit" disabled={pending}>
              {pending ? 'Входим...' : 'Войти'}
            </Button>
          </form>
          <ul className="demo-list">
            <li>Демо-доступ, пароль demo</li>
            <li>
              <button type="button" className="btn btn-ghost" onClick={() => setEmail('ivanov@demo.local')}>
                ivanov@demo.local — сотрудник
              </button>
            </li>
            <li>
              <button type="button" className="btn btn-ghost" onClick={() => setEmail('petrova@demo.local')}>
                petrova@demo.local — сотрудник
              </button>
            </li>
            <li>
              <button type="button" className="btn btn-ghost" onClick={() => setEmail('admin@demo.local')}>
                admin@demo.local — администратор
              </button>
            </li>
          </ul>
        </div>
      </section>
    </div>
  )
}
