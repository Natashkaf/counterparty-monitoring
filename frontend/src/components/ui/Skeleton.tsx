import { cn } from '../../lib/cn'

export function Skeleton({ className }: { className?: string }) {
  return <span className={cn('skeleton', className)} aria-hidden="true" />
}

export function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="skeleton-table" role="status" aria-label="Загрузка данных">
      <div className="skeleton-table-head">
        {Array.from({ length: cols }, (_, index) => (
          <Skeleton key={index} className="skeleton-line" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="skeleton-table-row">
          {Array.from({ length: cols }, (_, col) => (
            <Skeleton key={col} className={col === 0 ? 'skeleton-line wide' : 'skeleton-line'} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <section className="page" role="status" aria-label="Загрузка дашборда">
      <div className="page-head">
        <div className="stack">
          <Skeleton className="skeleton-line title" />
          <Skeleton className="skeleton-line medium" />
        </div>
        <Skeleton className="skeleton-btn" />
      </div>
      <div className="kpi-grid">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="kpi">
            <Skeleton className="skeleton-line short" />
            <Skeleton className="skeleton-line kpi" />
          </div>
        ))}
      </div>
      <div className="card">
        <Skeleton className="skeleton-line title" />
        <TableSkeleton rows={4} cols={5} />
      </div>
      <div className="grid-2">
        <div className="card stack">
          <Skeleton className="skeleton-line title" />
          <Skeleton className="skeleton-line" />
          <Skeleton className="skeleton-line medium" />
        </div>
        <div className="card stack">
          <Skeleton className="skeleton-line title" />
          <Skeleton className="skeleton-line" />
          <Skeleton className="skeleton-line medium" />
        </div>
      </div>
    </section>
  )
}

export function CardSkeleton() {
  return (
    <div className="card stack" role="status" aria-label="Загрузка">
      <Skeleton className="skeleton-line title" />
      <Skeleton className="skeleton-line" />
      <Skeleton className="skeleton-line medium" />
      <Skeleton className="skeleton-line short" />
    </div>
  )
}

export function PageSkeleton() {
  return (
    <section className="page" role="status" aria-label="Загрузка страницы">
      <div className="page-head">
        <div className="stack">
          <Skeleton className="skeleton-line title" />
          <Skeleton className="skeleton-line medium" />
        </div>
      </div>
      <CardSkeleton />
      <TableSkeleton />
    </section>
  )
}
