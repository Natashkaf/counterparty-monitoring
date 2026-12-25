import { useEffect, useRef } from 'react'

const LINE_COUNT = 34
const SAMPLE_COUNT = 128

type Sample = readonly [number, number]

// Spines traced from the original login-background recording (normalized 0-1).
const TOP_SPINE: Sample[] = [
  [-0.06, 0.248],
  [0.05, 0.268],
  [0.16, 0.318],
  [0.27, 0.358],
  [0.38, 0.392],
  [0.48, 0.424],
  [0.58, 0.468],
  [0.68, 0.538],
  [0.77, 0.628],
  [0.86, 0.742],
  [0.94, 0.868],
  [1.05, 1.015],
]

const BOTTOM_SPINE: Sample[] = [
  [-0.06, 0.688],
  [0.08, 0.728],
  [0.22, 0.778],
  [0.36, 0.828],
  [0.5, 0.878],
  [0.64, 0.922],
  [0.76, 0.955],
  [0.88, 0.978],
  [1.05, 1.035],
]

function sampleSpine(spine: Sample[], u: number): { x: number; y: number } {
  const clamped = Math.min(1, Math.max(0, u))
  const scaled = clamped * (spine.length - 1)
  const index = Math.min(spine.length - 2, Math.floor(scaled))
  const t = scaled - index
  const a = spine[index]
  const b = spine[index + 1]
  return {
    x: a[0] + (b[0] - a[0]) * t,
    y: a[1] + (b[1] - a[1]) * t,
  }
}

function ribbonPoint(
  u: number,
  lineT: number,
  time: number,
  width: number,
  height: number,
) {
  const top = sampleSpine(TOP_SPINE, u)
  const bottom = sampleSpine(BOTTOM_SPINE, u)
  const bunch = Math.pow(lineT, 0.88)
  const x = top.x + (bottom.x - top.x) * bunch * 0.06
  const y = top.y + (bottom.y - top.y) * bunch
  const wave =
    Math.sin(u * 5.2 + time * 0.58 + lineT * 1.25) * (0.012 + 0.018 * u) +
    Math.sin(u * 2.35 - time * 0.34 + lineT * 0.62) * 0.009 +
    Math.sin(time * 0.26 + lineT * 1.85) * 0.005

  return {
    x: x * width,
    y: (y + wave) * height,
  }
}

function lineAlpha(lineT: number, u: number, time: number) {
  const ridge = 0.2 + 0.68 * Math.pow(1 - lineT, 0.62)
  const fadeEnds = 0.38 + 0.62 * Math.sin(Math.PI * Math.min(1, Math.max(0, u)))
  const shimmer = 0.72 + 0.28 * Math.sin(u * 6.8 + time * 0.82 + lineT * 2.8)
  return Math.max(0.05, ridge * fadeEnds * shimmer)
}

function drawRibbon(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) {
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#060b17'
  ctx.fillRect(0, 0, width, height)

  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = Math.max(1, Math.min(1.25, height / 980))

  for (let i = 0; i < LINE_COUNT; i += 1) {
    const lineT = i / (LINE_COUNT - 1)
    const startU =
      lineT > 0.82 ? (lineT - 0.82) * 0.85 : lineT > 0.58 ? (lineT - 0.58) * 0.16 : 0

    ctx.beginPath()
    let drawing = false
    for (let s = 0; s <= SAMPLE_COUNT; s += 1) {
      const u = startU + ((1 - startU) * s) / SAMPLE_COUNT
      const point = ribbonPoint(u, lineT, time, width, height)
      const visible = point.y <= height + 10 && point.x >= -16 && point.x <= width + 16

      if (!visible) {
        drawing = false
        continue
      }

      if (!drawing) {
        ctx.moveTo(point.x, point.y)
        drawing = true
      } else {
        ctx.lineTo(point.x, point.y)
      }
    }

    ctx.strokeStyle = `rgba(188, 194, 192, ${lineAlpha(lineT, 0.52, time).toFixed(3)})`
    ctx.stroke()
  }
}

export function LoginBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frameId = 0
    let active = true

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.max(1, Math.round(rect.width * dpr))
      const height = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const paint = (now: number) => {
      const rect = canvas.getBoundingClientRect()
      const time = motionQuery.matches ? 0 : now / 1000
      drawRibbon(ctx, rect.width, rect.height, time)
    }

    const loop = (now: number) => {
      if (!active) {
        return
      }
      paint(now)
      if (!motionQuery.matches) {
        frameId = window.requestAnimationFrame(loop)
      }
    }

    const start = () => {
      window.cancelAnimationFrame(frameId)
      resize()
      if (motionQuery.matches) {
        paint(0)
        return
      }
      frameId = window.requestAnimationFrame(loop)
    }

    const onResize = () => {
      resize()
      paint(performance.now())
    }

    const observer = new ResizeObserver(onResize)
    observer.observe(canvas)
    motionQuery.addEventListener('change', start)
    start()

    return () => {
      active = false
      window.cancelAnimationFrame(frameId)
      observer.disconnect()
      motionQuery.removeEventListener('change', start)
    }
  }, [])

  return <canvas ref={canvasRef} className="login-bg-canvas" aria-hidden="true" />
}
