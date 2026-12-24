import { Link } from 'react-router'
import logoMarkUrl from '../assets/logo-mark.svg'
import { cn } from '../lib/cn'

export function Logo({
  to = '/',
  size = 'md',
  showWordmark = true,
}: {
  to?: string
  size?: 'md' | 'lg' | 'xl'
  showWordmark?: boolean
}) {
  const content = (
    <>
      <span
        className="brand-mark"
        aria-hidden="true"
        style={{
          WebkitMaskImage: `url("${logoMarkUrl}")`,
          maskImage: `url("${logoMarkUrl}")`,
        }}
      />
      {showWordmark ? (
        <span className="brand-copy">
          <span className="wordmark">CONTRAGENT</span>
        </span>
      ) : null}
    </>
  )

  const className = cn(
    'brand-lockup',
    size === 'lg' && 'lg',
    size === 'xl' && 'xl',
    !showWordmark && 'mark-only',
  )

  if (!to) {
    return <div className={className}>{content}</div>
  }

  return (
    <Link className={className} to={to} aria-label="CONTRAGENT">
      {content}
    </Link>
  )
}
