import type { LucideIcon } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useId } from 'react'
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
  const indicatorId = useId()
  const reduceMotion = useReducedMotion()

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
            {selected ? (
              <motion.span
                className="expandable-tabs-indicator"
                layoutId={reduceMotion ? undefined : indicatorId}
                initial={false}
                transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 480, damping: 38 }}
                aria-hidden="true"
              />
            ) : null}
            <Icon size={16} aria-hidden="true" />
            <span className="expandable-tabs-label">{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}
