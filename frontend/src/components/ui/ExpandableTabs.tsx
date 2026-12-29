import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/cn'

export function ExpandableTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel,
}: {
  tabs: Array<{ id: T; label: string; icon: LucideIcon }>
  value: T
  onChange: (id: T) => void
  ariaLabel: string
}) {
  return (
    <div className="expandable-tabs" role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab) => {
        const Icon = tab.icon
        const selected = tab.id === value
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            className={cn(selected && 'active')}
            onClick={() => onChange(tab.id)}
          >
            <Icon size={16} aria-hidden="true" />
            <span className="expandable-tabs-label">{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}
