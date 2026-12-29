import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { crumbsForPath } from '../lib/crumbs'
import { Breadcrumb } from './ui/Breadcrumb'

export function PageHeader({
  description,
  actions,
  currentLabel,
}: {
  description?: string
  actions?: ReactNode
  currentLabel?: string
}) {
  const location = useLocation()
  return (
    <div className="page-head">
      <div className="page-head-copy">
        <Breadcrumb items={crumbsForPath(location.pathname, currentLabel)} />
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className="page-head-actions">{actions}</div> : null}
    </div>
  )
}
