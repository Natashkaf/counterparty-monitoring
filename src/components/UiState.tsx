import { CardSkeleton, DashboardSkeleton, PageSkeleton, TableSkeleton } from './ui/Skeleton'

export function LoadingState({
  variant = 'table',
}: {
  text?: string
  variant?: 'table' | 'page' | 'dashboard' | 'card'
}) {
  if (variant === 'dashboard') return <DashboardSkeleton />
  if (variant === 'page') return <PageSkeleton />
  if (variant === 'card') return <CardSkeleton />
  return <TableSkeleton />
}

export function EmptyState({ text }: { text: string }) {
  return <p className="state">{text}</p>
}

export function ErrorState({ text }: { text: string }) {
  return <p className="state state-error">{text}</p>
}
