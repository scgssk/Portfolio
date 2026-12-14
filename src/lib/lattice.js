// Builds the two lattices as lists of walls. Units: arrowhead half-width = 1.

const cot = (deg) => 1 / Math.tan((deg * Math.PI) / 180)

// Double arrowhead: short walls at t1 and long walls at t2, measured from vertical.
export function arrowhead({ cols = 5, rows = 8, t1 = 60, t2 = 30 } = {}) {
  const c1 = cot(t1)
  const H = cot(t2) - c1
  const half = (cols - 1) / 2
  const walls = []
  for (let k = 0; k < rows; k++) {
    for (let i = 0; i < cols; i++) {
      const x = 2 * (i - half)
      for (const s of [-1, 1]) {
        walls.push([x, k * H + c1, x + s, k * H])
        walls.push([x, (k + 1) * H + c1, x + s, k * H])
      }
    }
  }
  const bottom = -0.55
  for (let i = 0; i < cols; i++) walls.push([2 * (i - half), c1, 2 * (i - half), bottom])
  return center(walls, bottom, rows * H + c1, cols)
}

export function hexagon({ cols = 5, rows = 6 } = {}) {
  const W = 10 / cols
  const a = W / Math.sqrt(3)
  const seen = new Map()
  for (let r = 0; r < rows; r++) {
    const n = cols - (r % 2)
    for (let i = 0; i < n; i++) {
      const cx = (i - (n - 1) / 2) * W
      const cy = r * 1.5 * a
      const p = [[0, -a], [W / 2, -a / 2], [W / 2, a / 2], [0, a], [-W / 2, a / 2], [-W / 2, -a / 2]]
      p.forEach((q, j) => {
        const s = p[(j + 1) % 6]
        const w = [cx + q[0], cy + q[1], cx + s[0], cy + s[1]]
        seen.set(`${((w[0] + w[2]) * 50) | 0},${((w[1] + w[3]) * 50) | 0}`, w)
      })
    }
  }
  return center([...seen.values()], -a, (rows - 1) * 1.5 * a + a, (cols * W) / 2)
}

function center(walls, y0, y1, halfWidth) {
  const m = (y0 + y1) / 2
  return {
    walls: walls.map(([a, b, c, d]) => [a, b - m, c, d - m]),
    halfHeight: (y1 - y0) / 2,
    halfWidth,
  }
}

// Turns the walls into an extruded mesh.
// Vertex: x, y, z, normal x, normal y, normal z, joint (0..1), bend (-1..1), kind
// kind: 0 lattice, 1 grip, 2 reference line
export function buildMesh({ walls, halfHeight, halfWidth }, { thickness = 0.27, depth = 0.75, grips = true, refs = false } = {}) {
  const out = []
  const r = thickness / 2
  const z = depth / 2 + 0.012
  const joints = new Map()
  for (const [a, b, c, d] of walls) {
    joints.set(`${Math.round(a * 100)},${Math.round(b * 100)}`, [a, b])
    joints.set(`${Math.round(c * 100)},${Math.round(d * 100)}`, [c, d])
  }
  const J = [...joints.values()]
  const hot = (x, y) => {
    let m = 9
    for (const [a, b] of J) m = Math.min(m, (a - x) ** 2 + (b - y) ** 2)
    return Math.exp(-m / 0.07)
  }
  const tri = (...v) => v.forEach((q) => out.push(...q))
  const quad = (a, b, c, d) => tri(a, b, c, a, c, d)

  // walls overlap at the joints, so step their faces slightly to avoid flicker
  walls.forEach(([x0, y0, x1, y1], w) => {
    const z = depth / 2 - 0.012 * (w % 3)
    const len = Math.hypot(x1 - x0, y1 - y0)
    const tx = (x1 - x0) / len
    const ty = (y1 - y0) / len
    const nx = -ty
    const ny = tx
    const n = 14
    const at = (i, s, zz, N) => {
      const u = i / n
      const x = x0 + (x1 - x0) * u + nx * r * s
      const y = y0 + (y1 - y0) * u + ny * r * s
      const j = hot(x, y)
      return [x, y, zz, ...N, j, s * Math.sin(2 * Math.PI * u) * (1 - Math.min(1, 1.6 * j)), 0]
    }
    for (let i = 0; i < n; i++) {
      const F = [0, 0, 1]
      quad(at(i, -1, z, F), at(i + 1, -1, z, F), at(i + 1, 0, z, F), at(i, 0, z, F))
      quad(at(i, 0, z, F), at(i + 1, 0, z, F), at(i + 1, 1, z, F), at(i, 1, z, F))
      for (const s of [-1, 1]) {
        const N = [nx * s, ny * s, 0]
        quad(at(i, s, -z, N), at(i + 1, s, -z, N), at(i + 1, s, z, N), at(i, s, z, N))
      }
    }
  })

  const R = r * 1.22
  for (const [x, y] of J) {
    const n = 22
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((k) => (k / n) * Math.PI * 2)
      const rim = (t, zz, N) => {
        const px = x + Math.cos(t) * R
        const py = y + Math.sin(t) * R
        return [px, py, zz, ...N, hot(px, py), 0, 0]
      }
      const F = [0, 0, 1]
      tri([x, y, z, ...F, 1, 0, 0], rim(a, z, F), rim(b, z, F))
      const Na = [Math.cos(a), Math.sin(a), 0]
      const Nb = [Math.cos(b), Math.sin(b), 0]
      quad(rim(a, -z, Na), rim(b, -z, Nb), rim(b, z, Nb), rim(a, z, Na))
    }
  }

  const box = (xa, xb, ya, yb, zz, kind) => {
    const v = (x, y, q, N) => [x, y, q, ...N, 0, 0, kind]
    const F = [0, 0, 1]
    quad(v(xa, ya, zz, F), v(xb, ya, zz, F), v(xb, yb, zz, F), v(xa, yb, zz, F))
    if (kind === 2) return
    for (const [p, q, N] of [
      [[xa, ya], [xb, ya], [0, -1, 0]], [[xb, ya], [xb, yb], [1, 0, 0]],
      [[xb, yb], [xa, yb], [0, 1, 0]], [[xa, yb], [xa, ya], [-1, 0, 0]],
    ]) quad(v(...p, -zz, N), v(...q, -zz, N), v(...q, zz, N), v(...p, zz, N))
  }
  if (grips) {
    const g = halfWidth + 0.5
    box(-g, g, halfHeight - 0.05, halfHeight + 1.15, z + 0.28, 1)
    box(-g, g, -halfHeight - 1.15, -halfHeight + 0.05, z + 0.28, 1)
  }
  if (refs) {
    for (const s of [-1, 1]) {
      const x = s * (halfWidth + r)
      for (let y = -halfHeight; y < halfHeight; y += 0.5) box(x - 0.022, x + 0.022, y, y + 0.27, z + 0.06, 2)
    }
  }
  return new Float32Array(out)
}
