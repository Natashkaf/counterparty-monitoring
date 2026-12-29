import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { Crumb } from '../../lib/crumbs'

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav className="breadcrumb" aria-label="Навигация">
      <ol className="breadcrumb-list">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="breadcrumb-item">
              {index > 0 ? <ChevronRight className="breadcrumb-sep" size={14} aria-hidden="true" /> : null}
              {item.to && !last ? (
                <Link to={item.to}>{item.label}</Link>
              ) : (
                <span aria-current={last ? 'page' : undefined}>{item.label}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
