// One set of plates that carries the visitor through the background section.
//   tower:    every plate is one month of study or work, newest on top
//   wall:     the same plates as tiles that flip to a picture for each paper and award
//   keyboard: the same plates again, four to a key, one key for each skill
// Where each of them stands comes from the empty .mast, .screen and .keys boxes in the page.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { EDUCATION, EXPERIENCE, SKILLS } from '../data/content'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (v, a = 0, b = 1) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const lerp = (a, b, t) => a + (b - a) * t

const INK = '#0b0b0e'
const COBALT = '#2313f0'
const PALE = '#eceef1'

/* ---------- months ---------- */
const month = (s) => { const [y, m] = s.split('-').map(Number); return y * 12 + m - 1 }
const now = new Date()
const NOW = now.getFullYear() * 12 + now.getMonth()
const span = (from, to) => [month(from), to ? month(to) : Math.max(NOW, month(from))]
const FIRST = Math.min(...EDUCATION.map((e) => month(e.from)))
const LAST = Math.max(...[...EDUCATION, ...EXPERIENCE].map((e) => span(e.from, e.to)[1]))
const STEP = 0.15                                      // height of one month
const TALL = (LAST - FIRST + 1) * STEP

const PLATES = []
for (const [work, list] of [[0, EDUCATION], [1, EXPERIENCE]]) {
  for (const e of list) {
    const [a, b] = span(e.from, e.to)
    for (let m = a; m <= b; m++) PLATES.push({ work, m, y: (m - FIRST) * STEP, id: `${work}${e.from}` })
  }
}
PLATES.sort((a, b) => b.m - a.m || a.work - b.work)

/* ---------- wall pictures, drawn on a 1000 x 900 canvas ---------- */
const COLS = 10
const ROWS = 9
const type = (g, text, size, x, y) => {
  g.font = `800 ${size}px "Mona Sans Variable", "Segoe UI", sans-serif`
  g.fontStretch = 'expanded'
  g.textAlign = 'center'
  g.fillText(text, x, y)
}
const ART = {
  bolt: [COBALT, '#fff', (g) => {
    g.beginPath()
    for (const [x, y] of [[600, 70], [250, 500], [470, 500], [400, 830], [750, 390], [530, 390]]) g.lineTo(x, y)
    g.fill()
  }],
  // a dial held below its limit
  gauge: [INK, '#fff', (g) => {
    g.lineWidth = 84
    g.beginPath(); g.arc(500, 600, 340, Math.PI, Math.PI * 1.7); g.stroke()
    g.strokeStyle = '#ff5a36'
    g.beginPath(); g.arc(500, 600, 340, Math.PI * 1.74, Math.PI * 2); g.stroke()
    g.lineWidth = 40; g.lineCap = 'round'; g.strokeStyle = '#fff'
    g.beginPath(); g.moveTo(500, 600); g.lineTo(610, 350); g.stroke()
    g.beginPath(); g.arc(500, 600, 62, 0, 7); g.fill()
  }],
  percent: [PALE, INK, (g) => { type(g, 'Top', 210, 500, 290); g.fillStyle = COBALT; type(g, '1%', 480, 500, 700) }],
  first: [COBALT, '#fff', (g) => type(g, '1st', 470, 500, 620)],
  // three levels climbed
  steps: [INK, '#fff', (g) => {
    g.fillRect(100, 600, 250, 200); g.fillRect(375, 400, 250, 400)
    g.fillStyle = '#ff5a36'; g.fillRect(650, 200, 250, 600)
  }],
  cup: [PALE, INK, (g) => {
    g.lineWidth = 52
    g.beginPath(); g.arc(290, 270, 105, Math.PI * 0.5, Math.PI * 1.5); g.stroke()
    g.beginPath(); g.arc(710, 270, 105, -Math.PI * 0.5, Math.PI * 0.5); g.stroke()
    g.beginPath(); g.moveTo(280, 110); g.lineTo(720, 110)
    g.bezierCurveTo(720, 400, 660, 540, 500, 570); g.bezierCurveTo(340, 540, 280, 400, 280, 110); g.fill()
    g.fillRect(462, 540, 76, 150); g.fillRect(330, 690, 340, 100)
  }],
}
const paint = (g, name) => {
  const [back, front, draw] = ART[name]
  g.reset()
  g.fillStyle = back
  g.fillRect(0, 0, 1000, 900)
  g.fillStyle = g.strokeStyle = front
  draw(g)
}

const board = (w, h) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return { g: c.getContext('2d'), map }
}

/* ---------- keys ---------- */
const NAMES = SKILLS.flatMap(([, v]) => v.split(', '))
const PER_KEY = 4
const LINE = 7
const KEY_TINT = [COBALT, PALE, INK]
const cap = { w: 256, h: 256 }
const labels = ({ g, map }) => {
  g.reset()
  g.fillStyle = '#000'
  g.fillRect(0, 0, g.canvas.width, g.canvas.height)
  g.fillStyle = '#fff'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  NAMES.forEach((name, i) => {
    const words = name.replace('scikit-learn', 'scikit- learn').split(' ')
    const font = (s) => { g.font = `700 ${s}px "Mona Sans Variable", "Segoe UI", sans-serif` }
    font(100)
    const size = Math.min(76, 100 * 222 / Math.max(...words.map((w) => g.measureText(w).width)))
    font(size)
    const [x, y] = [(i % LINE + 0.5) * cap.w, (Math.floor(i / LINE) + 0.5) * cap.h]
    words.forEach((w, k) => g.fillText(w, x, y + (k - (words.length - 1) / 2) * size * 1.02))
  })
  map.needsUpdate = true
}

const X = new THREE.Vector3(1, 0, 0)
const Y = new THREE.Vector3(0, 1, 0)

export function createPlates(root, environment, still, reveal) {
  const count = PLATES.length
  const scene = new THREE.Scene()
  scene.environment = environment
  scene.environmentIntensity = 0.8
  const sun = new THREE.DirectionalLight('#fff', 2.2)
  sun.position.set(-7, 9, 9)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 34 })
  sun.shadow.normalBias = 0.03
  sun.shadow.radius = 5
  scene.add(sun)
  const eye = new THREE.PerspectiveCamera(30, 1, 0.5, 60)
  eye.position.z = 14
  const viewH = 2 * 14 * Math.tan((15 * Math.PI) / 180)

  const sides = [board(1000, 900), board(1000, 900)]
  const caps = board(cap.w * LINE, cap.h * 3)
  const arts = [...root.querySelectorAll('[data-art]')]
  const shown = ['bolt', 'gauge']
  const refresh = () => { sides.forEach((s, i) => { paint(s.g, shown[i]); s.map.needsUpdate = true }); labels(caps) }
  refresh()
  Promise.all(['700', '800'].map((w) => document.fonts.load(`${w} 40px "Mona Sans Variable"`))).then(refresh, () => {})

  const uniforms = { front: { value: sides[0].map }, back: { value: sides[1].map }, caps: { value: caps.map }, mist: { value: new THREE.Vector2(-2, -1) } }
  const material = new THREE.MeshPhysicalMaterial({ roughness: 0.34, metalness: 1 })
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 tile, key; attribute vec2 show;
        varying vec2 vWall, vKey, vShow; varying float vFront;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec2 p = clamp(position.xy + .5, .002, .998);
        vFront = normal.z; vShow = show;
        vWall = (tile + vec2(p.x, normal.z < 0. ? 1. - p.y : p.y)) / vec2(${COLS}., ${ROWS}.);
        vKey = (key + p) / vec2(${LINE}., 3.);`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D front, back, caps; uniform vec2 mist;
        varying vec2 vWall, vKey, vShow; varying float vFront;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 art = vFront < 0. ? texture2D(back, vWall).rgb : texture2D(front, vWall).rgb;
        float ink = texture2D(caps, vKey).r * vShow.y * step(.5, vFront);
        vec3 label = dot(diffuseColor.rgb, vec3(.3, .6, .1)) > .4 ? vec3(.003) : vec3(1.);
        diffuseColor.rgb = mix(mix(diffuseColor.rgb, label, ink), art, vShow.x);`)
      // on phones the tower fades into the page above the text
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        gl_FragColor.rgb = mix(vec3(.961, .961, .953), gl_FragColor.rgb, smoothstep(mist.x, mist.y, gl_FragCoord.y));`)
      // satin metal, except where something is printed on it
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness * .62 * (1. - ink) * (1. - vShow.x * .7);')
  }
  const shape = new RoundedBoxGeometry(1, 1, 0.09, 3, 0.03)
  const each = (size, fill) => {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(count * size), size)
    for (let i = 0; i < count; i++) a.array.set(fill(i), i * size)
    return a
  }
  const keyOf = (i) => Math.floor(i / PER_KEY)
  shape.setAttribute('tile', each(2, (i) => [i % COLS, ROWS - 1 - Math.floor(i / COLS)]))
  shape.setAttribute('key', each(2, (i) => [keyOf(i) % LINE, 2 - Math.floor(keyOf(i) / LINE)]))
  const show = each(2, () => [0, 0])
  show.setUsage(THREE.DynamicDrawUsage)
  shape.setAttribute('show', show)
  const mesh = new THREE.InstancedMesh(shape, material, count)
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  mesh.castShadow = mesh.receiveShadow = true
  mesh.frustumCulled = false
  for (let i = 0; i < count; i++) mesh.setColorAt(i, new THREE.Color(PALE))
  scene.add(mesh)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0 }))
  floor.receiveShadow = true
  scene.add(floor)

  /* ---------- page boxes ---------- */
  const q = (s) => root.querySelector(s)
  const [mast, screen, keys, lead, records, skills] = ['.mast', '.screen', '.keys', '.lead', '.records', '.skills'].map(q)
  const entries = [...root.querySelectorAll('.entry')].map((el) => {
    const work = +!!el.closest('.jobs')
    const [a, b] = span(el.dataset.from, el.dataset.to)
    return { el, work, id: `${work}${el.dataset.from}`, from: a, to: b, glow: 0 }
  })
  const groups = [...root.querySelectorAll('.group')]
  const sets = [...skills.querySelectorAll('dl > div')]
  const narrow = matchMedia('(max-aspect-ratio: 1/1), (max-width: 760px)')  // same as in styles.css
  const glow = Object.fromEntries(entries.map((e) => [e.id, e]))
  let W = 1, H = 1, unit = 1, wide = true, dpr = 1
  let stops = []                                       // [page position, month height to look at, 0 far or 1 near]
  // On phones the entry that crosses this height of the screen is the one being shown.
  const holds = (el) => { const r = el.getBoundingClientRect(); return r.top <= H * 0.6 && r.bottom > H * 0.6 }
  const measure = (w, h, ratio) => {
    W = w; H = h; dpr = ratio; unit = viewH / H
    wide = !narrow.matches
    eye.aspect = W / H
    eye.updateProjectionMatrix()
    const mid = (el) => { const r = el.getBoundingClientRect(); return r.top + scrollY + r.height / 2 }
    stops = [[wide ? mid(lead) : root.getBoundingClientRect().top + scrollY + H * 0.6, TALL / 2, 0]]
    for (const e of entries) {
      const beside = wide && !e.work && e.el.closest('.span').querySelector('.jobs .entry')
      if (beside) continue                             // it stays put while the jobs next to it go by
      const long = !e.work && e.to - e.from > 30
      stops.push([mid(e.el), ((long ? e.to - 5 : (e.from + e.to) / 2) - FIRST) * STEP, 1])
    }
    stops.sort((a, b) => a[0] - b[0])
  }

  /* ---------- pointer ---------- */
  const ray = { from: new THREE.Vector3(), dir: new THREE.Vector3() }
  // Where the pointer meets a flat thing standing at `at`, turned by `turn`, in that thing's own coordinates
  const inv = new THREE.Quaternion()
  const onPlane = (pointer, at, turn, z, out) => {
    ray.dir.set(pointer.x, pointer.y, 0.5).unproject(eye).sub(eye.position)
    ray.from.copy(eye.position).sub(at)
    inv.copy(turn).invert()
    ray.from.applyQuaternion(inv); ray.dir.applyQuaternion(inv)
    return out.copy(ray.from).addScaledVector(ray.dir, (z - ray.from.z) / ray.dir.z)
  }

  const centre = (el, out) => {
    const r = el.getBoundingClientRect()
    out.set((r.left + r.width / 2 - W / 2) * unit, (H / 2 - r.top - r.height / 2) * unit, 0)
    return r
  }

  /* ---------- drawing ---------- */
  const seeds = PLATES.map((_, i) => { const s = Math.sin(i * 91.7) * 4375.5; return s - Math.floor(s) })
  const press = new Float32Array(NAMES.length)
  const typed = new Float32Array(NAMES.length)
  const at = [0, 1, 2].map(() => new THREE.Vector3())
  const pads = [0, 1, 2].map(() => new THREE.Vector3())   // phones: one small keyboard under each heading
  const lean = [0, 1, 2].map(() => new THREE.Quaternion())
  const pose = [0, 1].map(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(), c: new THREE.Color() }))
  const [tq, hit, m4, tint] = [new THREE.Quaternion(), new THREE.Vector3(), new THREE.Matrix4(), new THREE.Color()]
  const colours = { ink: new THREE.Color(INK), cobalt: new THREE.Color(COBALT), pale: new THREE.Color(PALE) }
  const keyColours = KEY_TINT.map((c) => new THREE.Color(c))
  let look = null                                      // [height, nearness], eased
  let flip = { began: -9, turns: 0, side: 0, busy: false }
  let hovered = null
  let row = -1
  let state = 0
  let hot = -1
  let level = null

  const tall = 1.9                                     // seconds for a whole flip, ripple included (1.3 on phones)
  const askFlip = (clock) => {
    if (flip.busy && clock - flip.began > (wide ? tall : 1.3)) flip = { ...flip, turns: flip.turns + 1, side: 1 - flip.side, busy: false }
    let want = wide ? hovered : arts.find(holds)
    if (!want && wide) {
      const line = H * 0.5
      let best = Infinity
      for (const el of arts) {
        const r = el.getBoundingClientRect()
        const d = Math.abs(r.top + r.height / 2 - line)
        if (d < best) { best = d; want = el }
      }
    }
    if (wide) for (const el of arts) el.classList.toggle('on', el === want)
    const name = want?.dataset.art
    if (!flip.busy && name && name !== shown[flip.side]) {
      const other = 1 - flip.side
      shown[other] = name
      paint(sides[other].g, name)
      sides[other].map.needsUpdate = true
      if (still) flip = { ...flip, turns: flip.turns + 1, side: other }
      else flip = { ...flip, began: clock, busy: true }
    }
  }

  const spot = [
    // tower
    (i, out, f) => {
      const { work, m, y, id } = PLATES[i]
      const e = glow[id].glow
      const near = level === null ? 0 : Math.exp(-(((y - level) / 0.42) ** 2))
      const k = f.k
      if (work) {
        out.p.set(0.66 + e * 0.42 * f.near + near * 0.12, y + STEP * 0.5 - f.y, 0.62 + e * 0.5 * f.near)
        out.s.set(1.15 * k, 1.15 * k, 0.55 * k)
        tq.setFromAxisAngle(Y, -0.3)
      } else {
        out.p.set(0, y - f.y, 0)
        const w = (2 + near * 0.28) * k
        out.s.set(w, w, 0.9 * k)
        tq.setFromAxisAngle(Y, m * 0.085 + f.turn + near * 0.5)
      }
      out.p.multiplyScalar(k).applyQuaternion(lean[0]).add(at[0])
      out.q.setFromAxisAngle(X, -Math.PI / 2).premultiply(tq).premultiply(lean[0])
      out.c.copy(colours.pale).lerp(work ? colours.ink : colours.cobalt, Math.max(e, 1 - f.near))
    },
    // wall
    (i, out, f) => {
      const [c, r] = [i % COLS, Math.floor(i / COLS)]
      const k = f.k
      const [x, y] = [(c - (COLS - 1) / 2) * k, ((ROWS - 1) / 2 - r) * k]
      const d = f.hit ? Math.hypot(x - f.hit.x, y - f.hit.y) / k : 9
      const near = Math.exp(-d * d * 0.35)
      const t = flip.busy ? smooth(f.clock - flip.began - (c + r) * (wide ? 0.055 : 0.036), 0, wide ? 0.85 : 0.65) : 0
      out.p.set(x, y, near * k * 0.55 + Math.sin(t * Math.PI) * k * 0.5).applyQuaternion(lean[1]).add(at[1])
      tq.setFromAxisAngle(X, (flip.turns + t) * Math.PI - near * 0.35 * (f.hit ? clamp((y - f.hit.y) / k, -1, 1) : 0))
      out.q.copy(lean[1]).multiply(tq)
      out.s.set(k * 0.965, k * 0.965, k * 1.6)
      if (r >= ROWS) out.s.setScalar(0)
      out.c.copy(colours.ink)
    },
    // keyboard
    (i, out, f) => {
      const n = keyOf(i)
      if (n >= NAMES.length) { out.p.copy(at[2]); out.s.setScalar(0); out.q.copy(lean[2]); out.c.copy(colours.pale); return }
      const layer = i % PER_KEY
      const k = f.k
      let [c, r] = [n % f.cols - (f.cols - 1) / 2, (f.rows - 1) / 2 - Math.floor(n / f.cols)]
      const group = Math.floor(n / LINE)
      const up = wide && row === group ? 0.3 : 0
      if (!wide) [c, r] = n % LINE < 4 ? [n % LINE - 1.5, 0.5] : [n % LINE - 5, -0.5]   // four keys over three
      const z = (0.06 + layer * 0.115 * (1 - press[n] * 0.72) + up) * k
      out.p.set(c * k, r * k, z).applyQuaternion(lean[2]).add(wide ? at[2] : pads[group])
      out.q.copy(lean[2])
      out.s.set(k * 0.9, k * 0.9, k * 1.05)
      out.c.copy(keyColours[group])
    },
  ]

  const frame = (dt, clock, pointer) => {
    const ease = (r) => (still ? 1 : 1 - Math.exp(-dt * r))
    // which arrangement, from 0 tower to 2 keyboard
    const arrive = (el, a, b) => smooth((H - el.getBoundingClientRect().top) / H, wide ? 0.12 : a, wide ? 0.92 : b)
    const want = arrive(records, 0.35, 0.86) + arrive(skills, 0.4, 0.8)
    state += (want - state) * ease(7)
    const base = clamp(Math.floor(state), 0, 1)
    const part = clamp(state - base)

    // tower
    const box = centre(mast, at[0])
    at[0].x -= box.width * unit * 0.03                 // room for the black plates on the right
    const line = scrollY + H * (wide ? 0.5 : 0.6)
    let [height, near] = [stops[0][1], stops[0][2]]
    for (let i = 1; i < stops.length; i++) {
      let t = smooth(line, stops[i - 1][0], stops[i][0])
      if (!wide) t = smooth(t, 0.1, 0.9)               // rest a little at each entry
      height = lerp(height, stops[i][1], t)
      near = lerp(near, stops[i][2], t)
    }
    look ??= [height, near]
    look[0] += (height - look[0]) * ease(6)
    look[1] += (near - look[1]) * ease(6)
    for (const e of entries) {
      const r = e.el.getBoundingClientRect()
      const y = (r.top + r.height / 2) / H
      const lit = wide ? y > 0.14 && y < 0.86 : holds(e.el)
      e.glow += ((lit ? 1 : 0) - e.glow) * ease(6)
      e.el.classList.toggle('on', wide ? e.glow > 0.5 : lit)
    }
    if (!wide) {
      for (const el of [...arts, ...groups]) el.classList.toggle('on', holds(el))
      lead.classList.toggle('gone', entries[0].el.getBoundingClientRect().top <= H * 0.6)
      skills.classList.toggle('on', state > 1.8)       // its text waits until the plates have landed
      const foot = Math.min(H, H - box.bottom) * dpr
      const lift = base ? 9e4 : part * 3 * H * dpr
      uniforms.mist.value.set(foot - lift, foot + 56 * dpr - lift)
    } else uniforms.mist.value.set(-2, -1)
    const far = (box.height * unit * (wide ? 0.8 : 0.74)) / TALL
    const close = Math.min((box.width * unit * (wide ? 0.72 : 0.76)) / 2.83, (box.height * unit) / (18 * STEP))
    const tower = { k: lerp(far, Math.max(far, close), look[1]), near: look[1], y: look[0] + STEP / 2, turn: -look[0] * 0.32 + pointer.sx * 0.35 + (still ? 0 : clock * 0.05), clock }
    lean[0].setFromAxisAngle(X, 0.36 - pointer.sy * 0.08)
    onPlane(pointer, at[0], lean[0], 0, hit)
    level = wide && base === 0 && part < 0.2 && pointer.on && Math.abs(hit.x) < 1.7 * tower.k ? hit.y / tower.k + tower.y : null
    if (level !== null && (level < -STEP || level > TALL)) level = null
    tell(pointer)

    // wall
    const sb = centre(screen, at[1])
    lean[1].setFromAxisAngle(Y, (wide ? -0.3 : -0.12) + pointer.sx * 0.22).multiply(tq.setFromAxisAngle(X, 0.04 - pointer.sy * 0.16))
    const wall = { k: Math.min((sb.width * 0.94) / COLS, (sb.height * 0.8) / ROWS) * unit, clock, hit: null }
    if (state > 0.9 && state < 1.1 && pointer.on) {
      onPlane(pointer, at[1], lean[1], 0, hit)
      if (Math.abs(hit.x) < wall.k * 5.4 && Math.abs(hit.y) < wall.k * 5) wall.hit = { x: hit.x, y: hit.y }
    }
    if (state > 0.3 && state < 1.7) askFlip(clock)

    // keyboard
    const kb = centre(keys, at[2])
    const cols = LINE
    const rows = NAMES.length / cols
    lean[2].setFromAxisAngle(X, (wide ? -0.72 : -0.34) - pointer.sy * 0.1).multiply(tq.setFromAxisAngle(Y, pointer.sx * 0.07))
    const side = Math.min(W * 0.225, 150)               // --key in styles.css
    const kbd = { k: (wide ? Math.min((kb.width * 0.8) / cols, (kb.height * 1.12) / rows) : side) * unit, cols, rows, clock }
    if (!wide) {
      sets.forEach((el, g) => {
        const r = el.getBoundingClientRect()
        pads[g].set((r.left + side * 2 - W / 2) * unit, (H / 2 - r.bottom + side * 1.04) * unit, 0)
      })
      at[2].copy(pads[2])
    }
    hot = -1
    if (state > 1.85 && pointer.on && !wide) {
      pads.forEach((p, g) => {
        onPlane(pointer, p, lean[2], 0.45 * kbd.k, hit)
        const low = hit.y < 0
        const c = Math.floor(hit.x / kbd.k + (low ? 1.5 : 2))
        if (Math.abs(hit.y) < kbd.k && c >= 0 && c < (low ? 3 : 4)) hot = g * LINE + (low ? 4 : 0) + c
      })
    } else if (state > 1.85 && pointer.on) {
      onPlane(pointer, at[2], lean[2], 0.45 * kbd.k, hit)
      const [c, r] = [Math.floor(hit.x / kbd.k + cols / 2), Math.floor(rows / 2 - hit.y / kbd.k)]
      if (c >= 0 && c < cols && r >= 0 && r < rows) hot = r * cols + c
    }
    if (hot >= 0 && pointer.down) typed[hot] = 1       // a quick tap still shows
    for (let n = 0; n < press.length; n++) {
      typed[n] = Math.max(0, typed[n] - dt * 3.5)
      const goal = Math.max(n === hot ? (pointer.down ? 1 : 0.5) : 0, Math.min(1, typed[n] * 1.6))
      press[n] += (goal - press[n]) * (1 - Math.exp(-dt * 18))
    }

    const facts = [tower, wall, kbd]
    for (let i = 0; i < count; i++) {
      const [a, b] = pose
      const late = seeds[i] * 0.35 + (i / count) * 0.2
      const t = smooth(part, late, late + 0.45)
      if (t < 1) spot[base](i, a, facts[base])
      if (t > 0) spot[base + 1](i, b, facts[base + 1])
      if (t === 0 || t === 1) {
        const s = t ? b : a
        m4.compose(s.p, s.q, s.s)
        tint.copy(s.c)
      } else {
        const loose = Math.sin(t * Math.PI)
        a.p.lerp(b.p, t)
        a.p.x += loose * (seeds[i] - 0.5) * 2.4
        a.p.z += loose * (0.6 + seeds[(i + 7) % count] * 2)
        a.q.slerp(b.q, t).multiply(tq.setFromAxisAngle(X, loose * (seeds[i] - 0.5) * 2.5))
        a.s.lerp(b.s, t)
        m4.compose(a.p, a.q, a.s)
        tint.copy(a.c).lerp(b.c, t)
      }
      mesh.setMatrixAt(i, m4)
      mesh.setColorAt(i, tint)
      show.setXY(i, base === 0 ? t : 1 - t, base === 1 && i % PER_KEY === PER_KEY - 1 ? t : 0)
    }
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = show.needsUpdate = true

    // a surface to cast shadows on, behind the wall and under the keys
    const w = state > 1.5 ? 2 : 1
    floor.quaternion.copy(lean[w])
    floor.position.set(0, 0, w === 2 ? 0 : -0.9 * wall.k).applyQuaternion(lean[w]).add(at[w])
    floor.material.opacity = w === 2 && !wide ? 0 : 0.2 * smooth(1 - Math.abs(state - w) * 3)
  }

  // the month under the pointer
  const sign = q('.month')
  const names = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' })
  let told = null
  const tell = (pointer) => {
    const m = level === null ? null : clamp(Math.floor(level / STEP + 0.5) + FIRST, FIRST, LAST)
    if (m !== told) {
      told = m
      sign.classList.toggle('on', m !== null)
      if (m !== null) sign.textContent = names.format(new Date(Math.floor(m / 12), m % 12))
    }
    if (m !== null) sign.style.translate = `${((pointer.x + 1) / 2) * W + 20}px ${((1 - pointer.y) / 2) * H - 20}px`
  }

  /* ---------- hands on ---------- */
  const over = (e) => { hovered = e.target.closest?.('[data-art]') ?? null }
  const out = () => { hovered = null }
  const rowIn = (e) => { row = sets.indexOf(e.target.closest?.('dl > div')) }
  const strike = (e) => {
    if (state < 1.8 || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.target.closest?.('input, textarea')) return
    NAMES.forEach((n, i) => { if (n[0].toLowerCase() === e.key.toLowerCase()) typed[i] = 1 })
  }
  // Clicking the tower goes to that month's entry.
  const jump = (e) => {
    if (level === null || e.target.closest('a')) return
    const m = level / STEP + FIRST
    const found = entries.filter((n) => m >= n.from - 0.5 && m <= n.to + 1).sort((a, b) => b.work - a.work)[0]
    if (found) reveal(found.el)
  }
  // Phones: tabbing to a link in a card that is not shown brings that card up.
  const focus = (e) => {
    const el = e.target.closest('.entry, .list li')
    if (!wide && el && !holds(el)) reveal(el)
  }
  // Nothing may stay pinned once this section has left the screen.
  const rest = () => { if (!wide) for (const el of root.querySelectorAll('.on')) el.classList.remove('on') }
  const list = q('.list')
  const table = skills.querySelector('dl')
  const wires = [[list, 'pointerover', over], [list, 'pointerleave', out], [table, 'pointerover', rowIn], [table, 'pointerleave', () => { row = -1 }], [window, 'keydown', strike], [root, 'click', jump], [root, 'focusin', focus]]
  for (const [el, name, fn] of wires) el.addEventListener(name, fn)

  return {
    scene, eye, measure, frame, rest,
    get grab() { return level !== null || hot >= 0 },
    stop() { for (const [el, name, fn] of wires) el.removeEventListener(name, fn) },
  }
}
