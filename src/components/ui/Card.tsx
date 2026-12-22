import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  tone?: 'plain' | 'pink' | 'yellow'
}

export function Card({ children, className = '', tone = 'plain' }: CardProps) {
  return <div className={`card card-${tone} ${className}`.trim()}>{children}</div>
}
