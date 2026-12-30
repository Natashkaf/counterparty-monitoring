import {
  Children,
  isValidElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'

interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

function optionLabel(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(optionLabel).join('')
  if (isValidElement<{ children?: ReactNode }>(node)) return optionLabel(node.props.children)
  return ''
}

function readOptions(children: ReactNode): SelectOption[] {
  const options: SelectOption[] = []
  Children.forEach(children, (child) => {
    if (!isValidElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>(child)) {
      return
    }
    if (child.type !== 'option') return
    options.push({
      value: String(child.props.value ?? ''),
      label: optionLabel(child.props.children),
      disabled: child.props.disabled,
    })
  })
  return options
}

function emitChange(
  onChange: ((event: ChangeEvent<HTMLSelectElement>) => void) | undefined,
  value: string,
) {
  onChange?.({
    target: { value },
    currentTarget: { value },
  } as ChangeEvent<HTMLSelectElement>)
}

export function Select({
  className,
  children,
  value,
  onChange,
  disabled,
  id,
  'aria-label': ariaLabel,
}: {
  className?: string
  children?: ReactNode
  value?: string | number
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void
  disabled?: boolean
  id?: string
  'aria-label'?: string
}) {
  const options = useMemo(() => readOptions(children), [children])
  const current = String(value ?? '')
  const selected = options.find((option) => option.value === current)
  const rootRef = useRef<HTMLSpanElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(current)
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({})

  useLayoutEffect(() => {
    if (!open) return
    const trigger = triggerRef.current
    if (trigger) {
      const rect = trigger.getBoundingClientRect()
      const width = Math.max(rect.width, 168)
      const estimated = Math.min(options.length * 36 + 12, 280)
      const below = window.innerHeight - rect.bottom - 12
      const openUp = below < estimated && rect.top > below
      const left = Math.min(rect.left, window.innerWidth - width - 8)
      setMenuStyle({
        position: 'fixed',
        left: Math.max(8, left),
        width,
        top: openUp ? undefined : rect.bottom + 8,
        bottom: openUp ? window.innerHeight - rect.top + 8 : undefined,
        maxHeight: Math.min(280, openUp ? rect.top - 16 : below),
      })
    }
    function onPointer(event: MouseEvent) {
      const target = event.target as Node
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setOpen(false)
    }
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    function onReposition() {
      const node = triggerRef.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      const width = Math.max(rect.width, 168)
      const estimated = Math.min(options.length * 36 + 12, 280)
      const below = window.innerHeight - rect.bottom - 12
      const openUp = below < estimated && rect.top > below
      const left = Math.min(rect.left, window.innerWidth - width - 8)
      setMenuStyle({
        position: 'fixed',
        left: Math.max(8, left),
        width,
        top: openUp ? undefined : rect.bottom + 8,
        bottom: openUp ? window.innerHeight - rect.top + 8 : undefined,
        maxHeight: Math.min(280, openUp ? rect.top - 16 : below),
      })
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onReposition)
    window.addEventListener('scroll', onReposition, true)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onReposition)
      window.removeEventListener('scroll', onReposition, true)
    }
  }, [open, options.length])

  function choose(next: string) {
    if (next !== current) emitChange(onChange, next)
    setOpen(false)
    triggerRef.current?.focus()
  }

  function move(step: number) {
    const enabled = options.filter((option) => !option.disabled)
    if (enabled.length === 0) return
    const index = Math.max(
      0,
      enabled.findIndex((option) => option.value === active),
    )
    const next = enabled[(index + step + enabled.length) % enabled.length]
    setActive(next.value)
  }

  function onTriggerKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!open) {
        setActive(current)
        setOpen(true)
        return
      }
      if (event.key === 'ArrowDown') move(1)
      if (event.key === 'ArrowUp') move(-1)
      if (event.key === 'Enter' || event.key === ' ') choose(active)
    }
  }

  return (
    <span className={cn('select-wrap', className)} ref={rootRef}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={cn('select-trigger', open && 'open')}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
        onClick={() => {
          setActive(current)
          setOpen((value) => !value)
        }}
        onKeyDown={onTriggerKey}
      >
        <span className="select-value">{selected?.label || '—'}</span>
        <ChevronDown className="select-chevron" size={14} aria-hidden="true" />
      </button>
      {open
        ? createPortal(
            <div
              ref={menuRef}
              id={listId}
              className="select-menu"
              data-placement={menuStyle.bottom !== undefined ? 'top' : 'bottom'}
              role="listbox"
              aria-label={ariaLabel}
              style={menuStyle}
            >
              {options.map((option) => {
                const isSelected = option.value === current
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={option.disabled}
                    className={cn(
                      'select-option',
                      isSelected && 'active',
                      option.value === active && 'focused',
                    )}
                    onMouseEnter={() => setActive(option.value)}
                    onClick={() => choose(option.value)}
                  >
                    <span>{option.label}</span>
                    {isSelected ? <Check size={14} aria-hidden="true" /> : null}
                  </button>
                )
              })}
            </div>,
            document.body,
          )
        : null}
    </span>
  )
}
