import { motion, useReducedMotion } from 'motion/react'

export function SidebarToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.button
      type="button"
      className="icon-btn sidebar-toggle"
      onClick={onToggle}
      aria-label={open ? 'Закрыть боковую панель' : 'Открыть боковую панель'}
      aria-controls="app-sidebar"
      aria-expanded={open}
      whileTap={reduceMotion ? undefined : { scale: 0.92 }}
      animate={{ rotate: open ? 90 : 0 }}
      transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 24 }}
    >
      {open ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
    </motion.button>
  )
}
