import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type HTMLAttributes,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/cn'

const MEDIA_QUERY =
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
const FADE_MS = 260

const particles = [
  { x: 42, y: 76, size: 3, duration: 3.8, delay: -0.8, dx: 6, dy: -28 },
  { x: 52, y: 42, size: 2, duration: 4.6, delay: -2.1, dx: -5, dy: -20 },
  { x: 61, y: 86, size: 4, duration: 4.2, delay: -1.5, dx: 8, dy: -34 },
  { x: 68, y: 58, size: 2, duration: 3.4, delay: -2.8, dx: -7, dy: -24 },
  { x: 76, y: 78, size: 3, duration: 5.0, delay: -0.5, dx: 5, dy: -38 },
  { x: 83, y: 36, size: 3, duration: 4.4, delay: -3.2, dx: -6, dy: -18 },
  { x: 91, y: 66, size: 4, duration: 3.9, delay: -1.9, dx: -4, dy: -30 },
  { x: 95, y: 90, size: 2, duration: 4.8, delay: -2.5, dx: -8, dy: -36 },
  { x: 30, y: 88, size: 2, duration: 4.5, delay: -1.2, dx: 7, dy: -22 },
  { x: 72, y: 24, size: 2, duration: 3.6, delay: -3.0, dx: 4, dy: -14 },
]

type ParticleStyle = CSSProperties & Record<`--${string}`, string | number>

interface Layer {
  host: HTMLElement
  active: boolean
}

interface HoverParticlesProps extends HTMLAttributes<HTMLDivElement> {
  targetSelector?: string
}

function subscribe(callback: () => void) {
  const media = window.matchMedia(MEDIA_QUERY)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

function getSnapshot() {
  return window.matchMedia(MEDIA_QUERY).matches
}

function getServerSnapshot() {
  return false
}

export function HoverParticles({
  children,
  className,
  targetSelector,
  onPointerOver,
  onPointerOut,
  onPointerLeave,
  onPointerDown,
  onFocus,
  onBlur,
  ...props
}: HoverParticlesProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const hovered = useRef<HTMLElement | null>(null)
  const focused = useRef<HTMLElement | null>(null)
  const timers = useRef(new Map<HTMLElement, number>())
  const [layers, setLayers] = useState<Layer[]>([])
  const enabled = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  useEffect(() => {
    const pending = timers.current
    function clear() {
      pending.forEach((timer) => window.clearTimeout(timer))
      pending.clear()
      hovered.current = null
      focused.current = null
    }
    if (!enabled) clear()
    return clear
  }, [enabled])

  const [wasEnabled, setWasEnabled] = useState(enabled)
  if (wasEnabled !== enabled) {
    setWasEnabled(enabled)
    if (!enabled) setLayers([])
  }

  function findTarget(node: EventTarget | null): HTMLElement | null {
    const root = rootRef.current
    if (!root || !(node instanceof Element) || !root.contains(node)) return null
    if (!targetSelector) return root
    const target = node.closest<HTMLElement>(targetSelector)
    return target && target !== root && root.contains(target) ? target : null
  }

  function sync(host: HTMLElement | null) {
    if (!host) return
    const active = hovered.current === host || focused.current === host
    const pending = timers.current.get(host)
    if (pending !== undefined) {
      window.clearTimeout(pending)
      timers.current.delete(host)
    }
    setLayers((current) => {
      const exists = current.some((layer) => layer.host === host)
      if (exists) {
        return current.map((layer) =>
          layer.host === host && layer.active !== active ? { host, active } : layer,
        )
      }
      return active ? [...current, { host, active: true }] : current
    })
    if (!active) {
      const timer = window.setTimeout(() => {
        timers.current.delete(host)
        setLayers((current) => current.filter((layer) => layer.host !== host))
      }, FADE_MS)
      timers.current.set(host, timer)
    }
  }

  function setHovered(next: HTMLElement | null) {
    if (hovered.current === next) return
    const previous = hovered.current
    hovered.current = next
    sync(previous)
    sync(next)
  }

  function setFocused(next: HTMLElement | null) {
    if (focused.current === next) return
    const previous = focused.current
    focused.current = next
    sync(previous)
    sync(next)
  }

  return (
    <div
      {...props}
      ref={rootRef}
      className={cn(className ?? '', targetSelector ? 'hover-particles-group' : 'hover-particles-host')}
      onPointerOver={(event) => {
        onPointerOver?.(event)
        if (enabled && event.pointerType === 'mouse' && getSnapshot()) {
          setHovered(findTarget(event.target))
        }
      }}
      onPointerOut={(event) => {
        onPointerOut?.(event)
        const next = findTarget(event.relatedTarget)
        if (next !== hovered.current) setHovered(null)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        setHovered(null)
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (event.pointerType !== 'mouse') {
          setHovered(null)
          setFocused(null)
        }
      }}
      onFocus={(event) => {
        onFocus?.(event)
        const target = findTarget(event.target)
        if (
          enabled &&
          target &&
          target.matches('a[href]:focus-visible') &&
          getSnapshot()
        ) {
          setFocused(target)
        }
      }}
      onBlur={(event) => {
        onBlur?.(event)
        if (focused.current && findTarget(event.relatedTarget) !== focused.current) {
          setFocused(null)
        }
      }}
    >
      {children}
      {enabled
        ? layers.map(({ host, active }) =>
            createPortal(
              <div
                className="hover-particles"
                data-active={active}
                aria-hidden="true"
              >
                {particles.map((particle, index) => {
                  const style: ParticleStyle = {
                    left: `${particle.x}%`,
                    top: `${particle.y}%`,
                    width: particle.size,
                    height: particle.size,
                    animationDuration: `${particle.duration}s`,
                    animationDelay: `${particle.delay}s`,
                    '--particle-x': `${particle.dx}px`,
                    '--particle-y': `${particle.dy}px`,
                  }
                  return <i key={index} style={style} />
                })}
              </div>,
              host,
              String(Array.from(host.parentElement?.children ?? []).indexOf(host)),
            ),
          )
        : null}
    </div>
  )
}
