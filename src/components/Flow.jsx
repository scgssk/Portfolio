import { useEffect, useRef } from 'react'
import { BANDS_RGB } from '../lib/palette'

// Ideal flow speed around a cylinder or a Joukowski airfoil, drawn as contour bands.
const WING = { cx: -0.09, cy: 0.1, r: Math.hypot(1.09, 0.1), tilt: 0.14 }

function cylinder(x, y) {
  const r2 = x * x + y * y
  if (r2 < 1) return -1
  const q = r2 * r2
  return Math.hypot(1 - (x * x - y * y) / q, (2 * x * y) / q) / 2
}

function airfoil(x0, y0) {
  const { cx, cy, r, tilt } = WING
  const ca = Math.cos(tilt)
  const sa = Math.sin(tilt)
  const x = x0 * ca - y0 * sa
  const y = x0 * sa + y0 * ca
  // inverse Joukowski map, z = w + 1/w: of the two roots, take the one outside the circle
  const re = x * x - y * y - 4
  const im = 2 * x * y
  const m = Math.hypot(re, im)
  const sr = Math.sqrt(Math.max(0, (m + re) / 2))
  const si = Math.sqrt(Math.max(0, (m - re) / 2)) * (im < 0 ? -1 : 1)
  const far = Math.hypot(x + sr - 2 * cx, y + si - 2 * cy) > Math.hypot(x - sr - 2 * cx, y - si - 2 * cy) ? 1 : -1
  const wx = (x + far * sr) / 2
  const wy = (y + far * si) / 2
  const zx = wx - cx
  const zy = wy - cy
  const d2 = zx * zx + zy * zy
  if (d2 < r * r) return -1
  // velocity around the circle, with circulation from the Kutta condition
  const G = 2 * r * Math.sin(tilt + Math.asin(cy / r))
  const a = (zx * zx - zy * zy) / (d2 * d2)
  const b = (2 * zx * zy) / (d2 * d2)
  const vr = ca - r * r * (ca * a + sa * b) + (G * zy) / d2
  const vi = -sa - r * r * (sa * a - ca * b) + (G * zx) / d2
  // divided by dz/dw = 1 - 1/w^2
  const w4 = (wx * wx + wy * wy) ** 2
  const jac = Math.hypot(1 - (wx * wx - wy * wy) / w4, (2 * wx * wy) / w4)
  return Math.hypot(vr, vi) / Math.max(0.02, jac) / 2
}

export default function Flow({ kind, label }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    const ro = new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio || 1, 2)
      const W = Math.round(c.clientWidth * d)
      const H = Math.round(c.clientHeight * d)
      if (!W || !H || (c.width === W && c.height === H)) return
      c.width = W
      c.height = H
      const g = c.getContext('2d')
      const img = g.createImageData(W, H)
      const wing = kind === 'airfoil'
      const f = wing ? airfoil : cylinder
      const unit = wing ? Math.max(W / 5.6, H / 4) : H / 3.4
      const ox = W * (wing ? 0.5 : 0.4)
      for (let j = 0, o = 0; j < H; j++) {
        for (let i = 0; i < W; i++, o += 4) {
          const v = f((i - ox) / unit, (H / 2 - j) / unit)
          const rgb = v < 0 ? [18, 18, 18] : BANDS_RGB[Math.min(10, Math.floor(v * 11))]
          img.data[o] = rgb[0]
          img.data[o + 1] = rgb[1]
          img.data[o + 2] = rgb[2]
          img.data[o + 3] = 255
        }
      }
      g.putImageData(img, 0, 0)
    })
    ro.observe(c)
    return () => ro.disconnect()
  }, [kind])
  return <div className="flow"><canvas ref={ref} role="img" aria-label={label} /></div>
}
