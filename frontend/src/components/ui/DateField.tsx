import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { formatDate } from '../../api/format'

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const MONTHS = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
]

function parseIso(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

function toIso(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function DateField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const selected = parseIso(value)
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState(() => startOfMonth(selected ?? new Date()))
  const [popoverStyle, setPopoverStyle] = useState<CSSProperties>({})

  useLayoutEffect(() => {
    if (!open) return
    function place() {
      const trigger = triggerRef.current
      if (!trigger) return
      const rect = trigger.getBoundingClientRect()
      const width = 276
      const left = Math.min(rect.left, window.innerWidth - width - 8)
      const estimated = 320
      const below = window.innerHeight - rect.bottom - 12
      const openUp = below < estimated && rect.top > below
      setPopoverStyle({
        position: 'fixed',
        left: Math.max(8, left),
        width,
        top: openUp ? undefined : rect.bottom + 8,
        bottom: openUp ? window.innerHeight - rect.top + 8 : undefined,
      })
    }
    place()
    function onPointer(event: MouseEvent) {
      const target = event.target as Node
      if (rootRef.current?.contains(target) || popoverRef.current?.contains(target)) return
      setOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open])

  const cells = useMemo(() => {
    const first = startOfMonth(cursor)
    const weekday = (first.getDay() + 6) % 7
    const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()
    const items: Array<{ key: string; date: Date | null }> = []
    for (let i = 0; i < weekday; i += 1) items.push({ key: `e-${i}`, date: null })
    for (let day = 1; day <= daysInMonth; day += 1) {
      items.push({ key: `d-${day}`, date: new Date(cursor.getFullYear(), cursor.getMonth(), day) })
    }
    return items
  }, [cursor])

  return (
    <div className="date-field" ref={rootRef}>
      <span>{label}</span>
      <button
        ref={triggerRef}
        type="button"
        className="date-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setCursor(startOfMonth(selected ?? new Date()))
          setOpen((current) => !current)
        }}
      >
        <span className={value ? '' : 'muted'}>{value ? formatDate(value) : 'дд.мм.гггг'}</span>
        <CalendarDays className="date-trigger-icon" size={15} aria-hidden="true" />
      </button>
      {open
        ? createPortal(
            <div className="date-popover" role="dialog" aria-label={label} ref={popoverRef} style={popoverStyle}>
              <div className="date-popover-head">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Предыдущий месяц"
                  onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
                >
                  <ChevronLeft size={16} />
                </button>
                <strong>
                  {MONTHS[cursor.getMonth()]} {cursor.getFullYear()}
                </strong>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Следующий месяц"
                  onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="date-weekdays">
                {WEEKDAYS.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>
              <div className="date-grid">
                {cells.map((cell) =>
                  cell.date ? (
                    <button
                      key={cell.key}
                      type="button"
                      className={value === toIso(cell.date) ? 'date-day active' : 'date-day'}
                      onClick={() => {
                        onChange(toIso(cell.date as Date))
                        setOpen(false)
                      }}
                    >
                      {cell.date.getDate()}
                    </button>
                  ) : (
                    <span key={cell.key} />
                  ),
                )}
              </div>
              <div className="date-popover-foot">
                <button type="button" className="btn btn-ghost" onClick={() => onChange('')}>
                  Сбросить
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    onChange(toIso(new Date()))
                    setOpen(false)
                  }}
                >
                  Сегодня
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
