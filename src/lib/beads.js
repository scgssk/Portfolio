// Thousands of small beads that rearrange themselves into a picture for each project.
import * as THREE from 'three'

const SIZE = 240

// Each drawing is made on a 200 x 200 canvas. White is the base layer, `a` the raised accent.
const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill() }
const word = (g, text, size, x, y, weight = 700) => {
  g.font = `${weight} ${size}px "Mona Sans Variable", "Nirmala UI", "Noto Sans", sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  g.fillText(text, x, y)
}
const cut = (g, draw) => { g.globalCompositeOperation = 'destination-out'; draw(); g.globalCompositeOperation = 'source-over' }

const SHAPES = {
  // wing section with air flowing past
  airfoil(g, a) {
    g.save()
    g.translate(100, 104); g.rotate(0.14); g.translate(-100, -104)
    g.beginPath(); g.moveTo(18, 104)
    g.bezierCurveTo(18, 62, 78, 60, 186, 110)
    g.bezierCurveTo(120, 114, 22, 134, 18, 104)
    g.fill()
    g.restore()
    g.strokeStyle = a
    g.lineWidth = 7
    g.lineCap = 'round'
    for (const [y, up] of [[78, 42], [58, 30], [38, 20], [140, -16], [160, -10]]) {
      g.beginPath(); g.moveTo(2, y + (up > 0 ? 8 : -2))
      g.bezierCurveTo(50, y - up, 110, y - up * 0.6, 198, y + (up > 0 ? 26 : 14)); g.stroke()
    }
  },
  // classroom board
  sahayak(g, a) {
    box(g, 10, 24, 180, 126, 8)
    cut(g, () => box(g, 20, 34, 160, 106, 3))
    box(g, 60, 154, 9, 32, 3); box(g, 131, 154, 9, 32, 3)
    g.fillStyle = a
    word(g, 'अ', 92, 100, 120)
  },
  // browser window with a tag
  weblite(g, a) {
    box(g, 8, 28, 184, 144, 12)
    cut(g, () => box(g, 17, 58, 166, 105, 5))
    cut(g, () => { for (const x of [24, 40, 56]) { g.beginPath(); g.arc(x, 43, 5, 0, 7); g.fill() } })
    g.strokeStyle = a
    g.lineWidth = 11
    g.lineCap = g.lineJoin = 'round'
    g.beginPath()
    g.moveTo(68, 84); g.lineTo(40, 110); g.lineTo(68, 136)
    g.moveTo(132, 84); g.lineTo(160, 110); g.lineTo(132, 136)
    g.moveTo(111, 78); g.lineTo(89, 142)
    g.stroke()
  },
  // shield around a map pin
  sheshield(g, a) {
    const shield = (s) => {
      g.save(); g.translate(100, 100); g.scale(s, s)
      g.beginPath(); g.moveTo(0, -92); g.quadraticCurveTo(38, -66, 76, -66)
      g.bezierCurveTo(78, 10, 62, 62, 0, 94); g.bezierCurveTo(-62, 62, -78, 10, -76, -66)
      g.quadraticCurveTo(-38, -66, 0, -92); g.fill(); g.restore()
    }
    shield(1)
    cut(g, () => shield(0.84))
    g.fillStyle = a
    g.beginPath(); g.arc(100, 82, 33, Math.PI * 0.86, Math.PI * 0.14)
    g.quadraticCurveTo(118, 116, 100, 146); g.quadraticCurveTo(82, 116, 69, 96); g.fill()
    cut(g, () => { g.beginPath(); g.arc(100, 82, 13, 0, 7); g.fill() })
  },
  // focus timer
  ironmind(g, a) {
    g.lineWidth = 15
    g.strokeStyle = '#fff'
    g.beginPath(); g.arc(100, 106, 80, 0, 7); g.stroke()
    box(g, 88, 2, 24, 17, 4)
    g.strokeStyle = a
    g.lineWidth = 26
    g.beginPath(); g.arc(100, 106, 50, -Math.PI / 2, Math.PI * 0.85); g.stroke()
    g.fillStyle = '#fff'
    box(g, 96, 62, 8, 50, 4)
  },
  // rupee coin
  paisa(g, a) {
    g.lineWidth = 14
    g.strokeStyle = '#fff'
    g.beginPath(); g.arc(100, 100, 86, 0, 7); g.stroke()
    g.lineWidth = 3
    g.beginPath(); g.arc(100, 100, 70, 0, 7); g.stroke()
    g.fillStyle = a
    word(g, '₹', 112, 100, 140)
  },
  // speech bubble
  quiz(g, a) {
    box(g, 10, 14, 180, 134, 26)
    g.beginPath(); g.moveTo(52, 140); g.lineTo(52, 188); g.lineTo(104, 140); g.fill()
    cut(g, () => { box(g, 21, 25, 158, 112, 17) })
    g.fillStyle = a
    word(g, '?', 104, 100, 118, 800)
  },
  // envelope
  mail(g) {
    box(g, 6, 40, 188, 124, 10)
    cut(g, () => {
      g.lineWidth = 8
      g.lineJoin = 'round'
      g.beginPath(); g.moveTo(8, 48); g.lineTo(100, 114); g.lineTo(192, 48); g.stroke()
      g.beginPath(); g.moveTo(12, 158); g.lineTo(70, 96); g.moveTo(188, 158); g.lineTo(130, 96); g.stroke()
    })
  },
}

let seed = 11
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647

function picture(name, count, accent) {
  const c = document.createElement('canvas')
  c.width = c.height = SIZE
  const g = c.getContext('2d', { willReadFrequently: true })
  g.scale(SIZE / 200, SIZE / 200)
  g.fillStyle = '#fff'
  SHAPES[name](g, '#f00')
  const px = g.getImageData(0, 0, SIZE, SIZE).data
  const spots = []
  for (let i = 0; i < SIZE * SIZE; i++) if (px[i * 4 + 3] > 140) spots.push(i)
  const pos = new Float32Array(count * 3)
  const col = new Float32Array(count * 3)
  const base = new THREE.Color('#f4f4f6')
  const top = new THREE.Color(accent)
  for (let k = 0; k < count; k++) {
    const i = spots[(rnd() * spots.length) | 0]
    const raised = px[i * 4 + 1] < 128
    pos[k * 3] = ((i % SIZE) + rnd()) / SIZE * 2 - 1
    pos[k * 3 + 1] = 1 - ((i / SIZE | 0) + rnd()) / SIZE * 2
    pos[k * 3 + 2] = (rnd() - 0.5) * 0.2 + (raised ? 0.24 : 0)
    ;(raised ? top : base).toArray(col, k * 3)
  }
  return { pos, col }
}

// A wide sheet of beads, seen at a low angle. The shader adds the swell.
function sea(count) {
  const pos = new Float32Array(count * 3)
  const cols = Math.ceil(Math.sqrt(count * 2.6))
  const rows = Math.ceil(count / cols)
  for (let k = 0; k < count; k++) {
    pos[k * 3] = ((k % cols) / (cols - 1) - 0.5) * 11
    pos[k * 3 + 1] = -1.25
    pos[k * 3 + 2] = 2.2 - ((k / cols | 0) / rows) * 7.5
  }
  return { pos, col: new Float32Array(count * 3).fill(0.93) }
}

export function createBeads(count) {
  const made = {}
  const get = (name, accent) => (made[name] ??= name === 'sea' ? sea(count) : picture(name, count, accent))
  const g = new THREE.BufferGeometry()
  const attr = (name, size) => {
    const a = new THREE.BufferAttribute(new Float32Array(count * size), size)
    g.setAttribute(name, a)
    return a
  }
  const at = { position: attr('position', 3), to: attr('to', 3), tint: attr('tint', 3), tintTo: attr('tintTo', 3) }
  const random = attr('random', 3)
  for (let i = 0; i < count * 3; i++) random.array[i] = rnd()

  const uniforms = {
    mixing: { value: 0 }, time: { value: 0 }, size: { value: 1 }, px: { value: 1 },
    placeA: { value: new THREE.Vector4() }, placeB: { value: new THREE.Vector4() },
    swell: { value: new THREE.Vector2() }, spin: { value: 0 }, pointer: { value: new THREE.Vector3(9, 9, 0) },
  }
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      attribute vec3 to, tint, tintTo, random;
      uniform float mixing, time, size, px, spin; uniform vec4 placeA, placeB; uniform vec2 swell; uniform vec3 pointer;
      varying vec3 vTint;
      vec3 put(vec3 p, vec4 place, float swell) {
        float c = cos(spin * (1. - swell)), s = sin(spin * (1. - swell));
        p.y += swell * (.2 * sin(p.x * 1.1 + time * .7) + .16 * sin(p.z * 1.7 - time * .9 + p.x * .5));
        return vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s) * place.w + place.xyz;
      }
      void main() {
        float m = smoothstep(0., 1., clamp(mixing * 1.5 - random.x * .5, 0., 1.));
        vec3 p = mix(put(position, placeA, swell.x), put(to, placeB, swell.y), m);
        float loose = sin(m * 3.14159);
        p += loose * (random - .5) * vec3(1.6, 1.6, 2.2);
        vec2 away = p.xy - pointer.xy;
        p.xy += normalize(away + 1e-4) * .22 * exp(-dot(away, away) * 9.) * pointer.z;
        vTint = mix(tint, tintTo, m);
        vec4 view = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * view;
        gl_PointSize = size * px * (.75 + random.y * .6) / -view.z;
      }`,
    fragmentShader: `
      varying vec3 vTint;
      void main() {
        vec2 q = gl_PointCoord * 2. - 1.; float d = dot(q, q);
        if (d > 1.) discard;
        vec3 n = vec3(q.x, -q.y, sqrt(1. - d));
        float light = max(dot(n, normalize(vec3(-.5, .8, .7))), 0.);
        vec3 c = vTint * (.2 + .85 * light) + pow(light, 24.) * .35;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  })
  const points = new THREE.Points(g, material)
  points.frustumCulled = false

  let key = ''
  return {
    points, uniforms,
    between(a, b) {
      const next = `${a.name}>${b.name}`
      if (next === key) return
      key = next
      const [p, q] = [get(a.name, a.accent), get(b.name, b.accent)]
      at.position.copyArray(p.pos); at.tint.copyArray(p.col); at.to.copyArray(q.pos); at.tintTo.copyArray(q.col)
      for (const k in at) at[k].needsUpdate = true
    },
  }
}
