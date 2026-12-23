// One fixed canvas behind the text. It shows the lattice in the hero, beads for the projects and
// the contact form, and the plates (plates.js) in the light section between them.
// Sections say what they want with data-beads="name" (and data-accent for the colour).
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { createLattice, openingY } from './lattice'
import { createBeads } from './beads'
import { createPlates } from './plates'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const lerp = (a, b, t) => a + (b - a) * t

// What the metal plates reflect: a grey studio with a few long lamps, so edges and faces catch light as they turn.
const studio = () => {
  const s = new THREE.Scene()
  s.background = new THREE.Color(0.42, 0.43, 0.46)
  const lamp = (power, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  lamp(5, 9, 3, 0, 9, -3)
  lamp(4, 2, 10, -9, 2, 3)
  lamp(2.6, 2, 10, 9, 1, 2)
  lamp(2.2, 7, 1.6, 2, 4, 9)
  lamp(0.03, 14, 7, 0, -7, 5)
  return s
}

export function createStage(canvas, hold, reveal) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const small = Math.min(innerWidth, innerHeight) < 600
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.autoClear = false
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true

  // hero
  const hero = new THREE.Scene()
  const room = new RoomEnvironment()
  const pmrem = new THREE.PMREMGenerator(renderer)
  hero.environment = pmrem.fromScene(room, 0.03).texture
  hero.environmentIntensity = 0.55
  const metal = pmrem.fromScene(studio(), 0.02).texture
  pmrem.dispose()
  const key = new THREE.DirectionalLight('#fff', 1.9)
  key.position.set(-5, 8, 9)
  hero.add(key)
  const lattice = createLattice()
  hero.add(lattice.mesh)
  const eye = new THREE.PerspectiveCamera(30, 1, 0.05, 100)

  // beads
  const beads = createBeads(small ? 8000 : 18000)
  const field = new THREE.Scene()
  field.add(beads.points)
  const lens = new THREE.PerspectiveCamera(40, 1, 0.1, 50)
  lens.position.z = 6
  const viewH = 2 * 6 * Math.tan((20 * Math.PI) / 180)

  const heroEl = document.querySelector('.hero')
  const stops = [...document.querySelectorAll('[data-beads]')].map((el) => ({
    el, name: el.dataset.beads, accent: el.dataset.accent, middle: 0,
  }))
  let W = 1
  let H = 1
  let heroRun = 1
  const room3d = { far: 25, x: 0, y: 0 }               // camera position that fits the lattice into the space the text leaves free
  const copyEl = heroEl.querySelector('.copy')
  const cover = document.querySelector('.background')  // the white section: no beads over it
  const contact = document.querySelector('.contact')
  const facts = document.querySelector('.facts')
  const plates = createPlates(cover, metal, still, reveal)
  let sharp = 1                                        // lowered on slow computers, see draw()
  const measure = () => {
    W = canvas.clientWidth || innerWidth
    H = canvas.clientHeight || innerHeight
    const dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.75) * sharp
    renderer.setPixelRatio(dpr)
    renderer.setSize(W, H, false)
    for (const c of [eye, lens]) { c.aspect = W / H; c.updateProjectionMatrix() }
    beads.uniforms.px.value = (H * dpr) / 100
    heroRun = heroEl.offsetHeight - H
    const wide = W / H > 1
    const base = copyEl.getBoundingClientRect()
    const [intro, name] = ['.intro', 'h1'].map((q) => copyEl.querySelector(q).getBoundingClientRect())
    const top = name.bottom - base.top + 10
    const free = Math.max(110, (wide ? H - 26 : intro.top - base.top - 8) - top)
    const left = wide ? intro.right : 0
    const span = 2 * Math.tan((15 * Math.PI) / 180)
    room3d.far = Math.max((9.4 * H) / free, wide ? (18 * H) / (W - left) : (15.7 * 0.52 * H) / W) / span
    room3d.y = ((top + free / 2 - H / 2) / H) * room3d.far * span
    room3d.x = (-left / 2 / H) * room3d.far * span
    plates.measure(W, H, dpr)
    for (const s of stops) {
      const r = s.el.getBoundingClientRect()
      s.middle = r.top + scrollY + r.height / 2
      const text = s.el.querySelector('.over').getBoundingClientRect()
      s.above = clamp((text.top - r.top) / H, 0.2, 1)  // free height above the text, as a share of the screen
    }
  }
  const watch = new ResizeObserver(measure)
  watch.observe(document.body)
  addEventListener('resize', measure)
  measure()

  // Where a picture sits: x, y, z, scale. Beside the text on wide screens, above it on tall ones.
  const place = ({ name, above }, out) => {
    const wide = W / H > 1
    const viewW = viewH * (W / H)
    if (name === 'sea') {                              // keep the waves just below the research text
      const under = facts.getBoundingClientRect().bottom / H + 0.04
      return out.set(0, clamp(-1.45 - (under - 0.8) / 0.17, -6, wide ? -0.85 : -1.3), 0, 1)
    }
    if (name === 'mail') {                             // fixed to the middle of its section, so it scrolls with it
      const r = contact.getBoundingClientRect()
      return out.set(-viewW * 0.25, (0.5 - (r.top + r.height / 2) / H) * viewH, 0, Math.min(1.1, viewW * 0.17))
    }
    if (wide) return out.set(viewW * 0.23, 0, 0, Math.min(1.5, viewW * 0.2))
    const [top, end] = [78 / H, above - 14 / H]
    return out.set(0, (0.5 - (top + end) / 2) * viewH, 0, clamp(((end - top) / 2) * viewH * 0.92, 0.35, Math.min(viewW * 0.4, 1.15)))
  }
  const size = (name) => (name === 'mail' && W / H <= 1 ? 0 : name === 'sea' ? 3.6 : small ? 3.8 : 3.3)

  const pointer = { x: 0, y: 0, sx: 0, sy: 0, on: 0, down: false }
  const move = (e) => {
    pointer.x = (e.clientX / W) * 2 - 1
    pointer.y = 1 - (e.clientY / H) * 2
    pointer.on = e.pointerType === 'mouse' ? 1 : 0
  }
  const push = (e) => { move(e); pointer.on = 1; pointer.down = true }
  const lift = (e) => { pointer.down = false; pointer.on = e.pointerType === 'mouse' ? 1 : 0 }
  addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerdown', push, { passive: true })
  addEventListener('pointerup', lift, { passive: true })
  addEventListener('pointercancel', lift, { passive: true })

  let load = 0
  let frame = 0
  let last = performance.now()
  let clock = 0
  let pace = 0.016                                     // average seconds per frame
  let since = 0
  let retries = 3
  const draw = (now) => {
    frame = requestAnimationFrame(draw)
    const gap = (now - last) / 1000
    const dt = Math.min(0.05, gap)
    // Below about 25 frames a second, give up some sharpness to keep scrolling smooth.
    if (gap < 0.25) { pace += (gap - pace) * 0.05; since += gap }
    if (pace > 0.04 && since > 1.5 && sharp > 0.65) {
      sharp *= 0.85
      since = 0
      measure()
    } else if (sharp < 1 && retries && pace < 0.035 && since > 5) {   // it was only a hiccup: sharpen again
      sharp = 1
      retries--
      since = 0
      measure()
    }
    last = now
    if (!still) clock += Math.min(0.25, gap)           // real time, so slow computers do not see slow motion
    const y = scrollY
    if (!still) {
      pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 5))
      pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 5))
    }
    renderer.clear()

    const p = clamp(y / heroRun)
    heroEl.style.setProperty('--fade', (1 - smooth(p, 0.02, 0.3)).toFixed(3))
    copyEl.style.pointerEvents = p > 0.25 ? 'none' : ''
    heroEl.style.setProperty('--dive', smooth(p, 0.58, 0.8).toFixed(3))

    if (p < 1) {
      const want = hold.current ? 1 : Math.max(0.5 + 0.2 * Math.sin(clock * 0.8), smooth(p, 0, 0.5))
      load += (want - load) * (1 - Math.exp(-dt * (hold.current ? 5 : 2.4)))
      if (still) load = want
      lattice.setLoad(load)
      const fly = smooth(p, 0.05, 1)
      const turn = 1 - smooth(p, 0.05, 0.6)
      eye.position.set(lerp(room3d.x, 0, smooth(p, 0.02, 0.5)), lerp(room3d.y, openingY(load), smooth(p, 0.02, 0.5)), lerp(room3d.far, -1.4, fly ** 1.25))
      lattice.mesh.rotation.set(turn * (0.2 - pointer.sy * 0.1), turn * (-0.46 + pointer.sx * 0.22), turn * 0.07)
      if (eye.position.z > -1) renderer.render(hero, eye)
    }

    // The white section slides over the beads like a sheet, so draw only above or below it.
    const sheet = cover.getBoundingClientRect()
    const above = Math.min(H, sheet.top)
    const below = Math.min(H, H - sheet.bottom)
    if (sheet.top < H && sheet.bottom > 0) {
      plates.frame(dt, clock, pointer)
      const [from, to] = [Math.max(0, sheet.top), Math.min(H, sheet.bottom)]
      renderer.setScissor(0, H - to, W, to - from)
      renderer.setScissorTest(true)
      renderer.render(plates.scene, plates.eye)
      renderer.setScissorTest(false)
      cover.style.cursor = plates.grab ? 'pointer' : ''
    } else plates.rest()
    if (above <= 0 && below <= 0) return
    let a = stops[stops.length - 1]                    // the envelope
    let b = a
    let m = 0
    if (above > 0) {                                   // or: which two pictures are we between?
      const at = y + H / 2
      let i = 0
      while (i < stops.length - 3 && at > stops[i + 1].middle) i++
      ;[a, b] = [stops[i], stops[i + 1]]
      m = smooth((at - a.middle) / (b.middle - a.middle), 0.22, 0.78)
    }
    const dot = lerp(size(a.name), size(b.name), m) * smooth(p, 0.72, 0.98)
    if (dot > 0.02) {
      const [from, to] = [a, b]
      beads.between(from, to)
      const u = beads.uniforms
      u.mixing.value = m
      u.time.value = clock
      u.size.value = dot
      u.swell.value.set(+(from.name === 'sea'), +(to.name === 'sea'))
      u.spin.value = Math.sin(clock * 0.5) * 0.32 + pointer.sx * 0.3
      place(from, u.placeA.value)
      place(to, u.placeB.value)
      u.pointer.value.set(pointer.sx * viewH * (W / H) / 2, pointer.sy * viewH / 2, pointer.on)
      renderer.setScissor(0, above > 0 ? H - above : 0, W, above > 0 ? above : below)
      renderer.setScissorTest(true)
      renderer.render(field, lens)
      renderer.setScissorTest(false)
    }
  }
  frame = requestAnimationFrame(draw)

  return () => {
    cancelAnimationFrame(frame)
    watch.disconnect()
    removeEventListener('resize', measure)
    removeEventListener('pointermove', move)
    removeEventListener('pointerdown', push)
    removeEventListener('pointerup', lift)
    removeEventListener('pointercancel', lift)
    plates.stop()
    renderer.dispose()
  }
}
