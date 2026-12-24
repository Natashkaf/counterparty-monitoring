import { AnimatePresence, motion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/cn'

const spring = { type: 'spring' as const, bounce: 0.18, duration: 0.45 }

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
          <motion.button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-label={tab.label}
            className={cn(selected && 'active')}
            onClick={() => onChange(tab.id)}
            transition={spring}
          >
            <Icon size={16} aria-hidden="true" />
            <AnimatePresence initial={false}>
              {selected ? (
                <motion.span
                  className="expandable-tabs-label"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={spring}
                >
                  {tab.label}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </motion.button>
        )
      })}
    </div>
  )
}
