import { useEffect, useRef, useState } from 'react'
import { createSpecimen } from '../lib/specimen'
import { arrowhead, hexagon } from '../lib/lattice'
import { bandColor } from '../lib/palette'

// Flat drawing, shown only when WebGL is unavailable.
function Flat({ type, label }) {
  const { walls, halfWidth, halfHeight } = type === 'hexagon' ? hexagon() : arrowhead()
  return (
    <svg className="specimen" role="img" aria-label={label}
      viewBox={`${-halfWidth - 1} ${-halfHeight - 1} ${2 * halfWidth + 2} ${2 * halfHeight + 2}`}>
      {walls.map(([a, b, c, d], i) => (
        <line key={i} x1={a} y1={-b} x2={c} y2={-d} strokeWidth=".27" strokeLinecap="round"
          stroke={bandColor(0.5 + (a + c) / 4 / halfWidth)} />
      ))}
    </svg>
  )
}

// `load` (from useLoad) holds the wanted stretch, 0 to 1. The drawing eases towards it.
export default function Specimen({ load, field = 'across', options, label, onLoad }) {
  const canvas = useRef(null)
  const scene = useRef(null)
  const wake = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const el = canvas.current
    const s = createSpecimen(el, options)
    if (!s) {
      setFailed(true)
      return
    }
    scene.current = s
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer = { x: 0, y: 0 }
    let frame = 0
    let visible = true
    let last = 0

    const tick = (now) => {
      frame = 0
      if (!visible) return
      const k = still ? 1 : 1 - Math.exp(-Math.min(120, Math.max(4, now - last)) / 130)
      last = now
      let moving = false
      const ease = (a, b) => {
        if (Math.abs(b - a) < 0.0005) return b
        moving = true
        return a + (b - a) * k
      }
      s.state.load = ease(s.state.load, load.get())
      s.state.px = ease(s.state.px, pointer.x)
      s.state.py = ease(s.state.py, pointer.y)
      s.state.field = s.state.field.map((v, i) => ease(v, s.state.target[i]))
      s.draw()
      onLoad?.(s.state.load)
      if (moving) frame = requestAnimationFrame(tick)
    }
    const run = () => {
      if (!frame) {
        last = performance.now() - 16
        frame = requestAnimationFrame(tick)
      }
    }
    wake.current = run

    const size = new ResizeObserver(() => { s.resize(); run() })
    size.observe(el)
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) run() })
    seen.observe(el)
    const move = (e) => {
      if (still || e.pointerType !== 'mouse') return
      pointer.x = (e.clientX / innerWidth) * 2 - 1
      pointer.y = (e.clientY / innerHeight) * 2 - 1
      if (visible) run()
    }
    addEventListener('pointermove', move)
    const off = load.subscribe(run)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      seen.disconnect()
      removeEventListener('pointermove', move)
      off()
    }
  }, [load, options, onLoad])

  useEffect(() => {
    scene.current?.setField(field)
    wake.current?.()
  }, [field])

  if (failed) return <Flat type={options.type} label={label} />
  return <canvas ref={canvas} className="specimen" role="img" aria-label={label} />
}
