import { Lock, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth'
import loginArt from '../assets/login-art.png'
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
      <section className="login-panel">
        <div className="login-card">
          <h1>Вход в систему</h1>
          <p className="login-card-lead">Договоры, изменения и уведомления.</p>
          <form onSubmit={onSubmit}>
            <label className="field login-field">
              Email
              <span className="login-input">
                <Mail size={16} aria-hidden="true" />
                <input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="username"
                  placeholder="ivanov@demo.local"
                />
              </span>
            </label>
            <label className="field login-field">
              Пароль
              <span className="login-input">
                <Lock size={16} aria-hidden="true" />
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder="••••"
                />
              </span>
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
      <div className="login-art">
        <div className="login-art-frame">
          <img src={loginArt} alt="" />
        </div>
      </div>
    </div>
  )
}
