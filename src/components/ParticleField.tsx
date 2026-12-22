import { useEffect, useRef } from 'react'

interface Point3D {
  x: number
  y: number
  z: number
}

function readThemeColor(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return value || fallback
}

export function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const context = canvas.getContext('2d')
    if (!context) return undefined

    const points: Point3D[] = Array.from({ length: 96 }, () => ({
      x: (Math.random() - 0.5) * 2.2,
      y: (Math.random() - 0.5) * 2.2,
      z: (Math.random() - 0.5) * 2.2,
    }))

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let angleY = 0
    let angleX = 0.35

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const ratio = window.devicePixelRatio || 1
      canvas.width = Math.max(1, Math.floor(rect.width * ratio))
      canvas.height = Math.max(1, Math.floor(rect.height * ratio))
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    const draw = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const pointColor = readThemeColor('--purple', '#6d4ecf')
      const lineColor = readThemeColor('--purple-deep', '#5a3db8')

      context.clearRect(0, 0, width, height)

      const projected = points.map((point) => {
        const cosY = Math.cos(angleY)
        const sinY = Math.sin(angleY)
        const cosX = Math.cos(angleX)
        const sinX = Math.sin(angleX)
        const x1 = point.x * cosY - point.z * sinY
        const z1 = point.x * sinY + point.z * cosY
        const y1 = point.y * cosX - z1 * sinX
        const z2 = point.y * sinX + z1 * cosX
        const depth = 3.2 / (3.2 + z2)
        const centerX = width < 700 ? width * 0.5 : width * 0.7
        const spreadX = width < 700 ? width * 0.48 : Math.min(width, height) * 0.4
        const spreadY = width < 700 ? height * 0.48 : Math.min(width, height) * 0.4
        return {
          x: centerX + x1 * depth * spreadX,
          y: height / 2 + y1 * depth * spreadY,
          depth,
        }
      })

      for (let i = 0; i < projected.length; i += 1) {
        for (let j = i + 1; j < projected.length; j += 1) {
          const a = projected[i]
          const b = projected[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const distance = Math.hypot(dx, dy)
          if (distance < (width < 700 ? 110 : 130)) {
            context.beginPath()
            context.strokeStyle = lineColor
            context.globalAlpha = Math.max(0.08, 0.42 - distance / 220) * ((a.depth + b.depth) / 2)
            context.lineWidth = 1
            context.moveTo(a.x, a.y)
            context.lineTo(b.x, b.y)
            context.stroke()
          }
        }
      }

      projected
        .slice()
        .sort((a, b) => a.depth - b.depth)
        .forEach((point) => {
          context.beginPath()
          context.globalAlpha = 0.35 + point.depth * 0.55
          context.fillStyle = pointColor
          context.arc(point.x, point.y, 2.2 + point.depth * 2.4, 0, Math.PI * 2)
          context.fill()
        })

      context.globalAlpha = 1

      if (!reduceMotion) {
        angleY += 0.006
        angleX = 0.35 + Math.sin(angleY * 0.7) * 0.18
        frame = window.requestAnimationFrame(draw)
      }
    }

    resize()
    draw()

    const observer = new ResizeObserver(() => {
      resize()
      if (reduceMotion) draw()
    })
    observer.observe(canvas)

    return () => {
      observer.disconnect()
      window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="particle-field" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
