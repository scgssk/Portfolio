// The double-arrow lattice in the hero.
// Its walls keep their length and hinge at the joints, so when it is pulled taller it also
// gets wider. The vertex shader works the joints out from one number, the half-width `w`.
import * as THREE from 'three'

const COLS = 7
const ROWS = 5
const REST = 0.86                                      // half-width of a cell before pulling
const FULL = 1.12                                      // and fully pulled
const L1 = 1 / Math.sin(Math.PI / 3)                   // short walls
const L2 = 2                                           // long walls
const R = 0.125                                        // half the wall thickness
const D = 0.42                                         // half the depth
const BEVEL = 0.045

const BANDS = [
  '#2b2f8c', '#2f5fd0', '#2a98de', '#22bfc4', '#39c98a', '#8ed64f',
  '#d6dc3c', '#f8c22f', '#f88c26', '#e64d20', '#a81818',
]

const c1 = (w) => Math.sqrt(L1 * L1 - w * w)
const pitch = (w) => Math.sqrt(L2 * L2 - w * w) - c1(w)
const middle = (w) => (ROWS * pitch(w) + c1(w)) / 2
export const widthAt = (load) => REST + (FULL - REST) * load
// Height of the middle of the central opening, which the camera flies through.
export const openingY = (load) => {
  const w = widthAt(load)
  return (Math.floor(ROWS / 2) + 0.5) * pitch(w) + c1(w) - middle(w)
}

// Outline of a wall, front to back, with a small rounded edge: [distance from the axis, z, normal]
function profile(r) {
  const p = []
  for (const s of [1, -1]) {
    const steps = [0, 1, 2, 3, 4].map((k) => (k / 4) * (Math.PI / 2))
    if (s < 0) steps.reverse()
    for (const a of steps) {
      p.push([r - BEVEL + Math.sin(a) * BEVEL, s * (D - BEVEL + Math.cos(a) * BEVEL), Math.sin(a), s * Math.cos(a)])
    }
  }
  return p
}

function geometry() {
  const pos = [], nor = [], A = [], B = [], U = []
  // v: [along, across, z, normal along, across, z, u]
  const put = (a, b, ...vs) => {
    for (let k = 0; k < vs.length; k += 3) {
      const [p, q, r] = vs.slice(k, k + 3)
      const [e, f] = [q, r].map((v) => [v[0] + v[6] - p[0] - p[6], v[1] - p[1], v[2] - p[2]])
      const out = (e[1] * f[2] - e[2] * f[1]) * (p[3] + q[3] + r[3]) + (e[2] * f[0] - e[0] * f[2]) * (p[4] + q[4] + r[4])
        + (e[0] * f[1] - e[1] * f[0]) * (p[5] + q[5] + r[5])
      for (const v of out < 0 ? [p, r, q] : [p, q, r]) {   // keep every triangle facing outwards
        pos.push(v[0], v[1], v[2]); nor.push(v[3], v[4], v[5]); A.push(...a); B.push(...b); U.push(v[6])
      }
    }
  }
  const quad = (a, b, p, q, r, s) => put(a, b, p, q, r, p, r, s)

  const wall = profile(R)
  const bar = (a, b) => {
    const at = (u, side, [d, z, nd, nz]) => [0, side * d, z, 0, side * nd, nz, u]
    for (const side of [1, -1]) {
      for (let i = 0; i < wall.length - 1; i++) quad(a, b, at(0, side, wall[i]), at(1, side, wall[i]), at(1, side, wall[i + 1]), at(0, side, wall[i + 1]))
    }
    for (const z of [1, -1]) {
      const f = [R - BEVEL, z * D, 0, z]
      quad(a, b, at(0, 1, f), at(1, 1, f), at(1, -1, f), at(0, -1, f))
    }
  }

  const pin = profile(R * 1.04).map(([d, z, nd, nz]) => [d, z * 1.03, nd, nz])
  const joint = (a) => {
    const n = 20
    const at = (t, [d, z, nd, nz]) => [Math.cos(t) * d, Math.sin(t) * d, z, Math.cos(t) * nd, Math.sin(t) * nd, nz, 0]
    for (let k = 0; k < n; k++) {
      const s = (k / n) * Math.PI * 2
      const t = ((k + 1) / n) * Math.PI * 2
      for (let i = 0; i < pin.length - 1; i++) quad(a, a, at(s, pin[i]), at(t, pin[i]), at(t, pin[i + 1]), at(s, pin[i + 1]))
      put(a, a, [0, 0, pin[0][1], 0, 0, 1, 0], at(s, pin[0]), at(t, pin[0]))
    }
  }

  // A joint is [column in half-widths, row, 1 if it is the point of an arrow]
  const joints = new Map()
  const seen = (j) => { joints.set(j.join(), j); return j }
  for (let k = 0; k < ROWS; k++) {
    for (let i = 0; i < COLS; i++) {
      const x = 2 * i - (COLS - 1)
      for (const s of [-1, 1]) {
        bar(seen([x, k, 1]), seen([x + s, k, 0]))
        bar(seen([x, k + 1, 1]), seen([x + s, k, 0]))
      }
    }
  }
  joints.forEach(joint)

  const g = new THREE.BufferGeometry()
  const add = (name, data, size) => g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(data), size))
  add('position', pos, 3); add('normal', nor, 3); add('jointA', A, 3); add('jointB', B, 3); add('along', U, 1)
  return g
}

// Black spray-paint dots on white, as used for digital image correlation. Tiles seamlessly.
const TILE = 2.4                                       // size of the tile, in lattice units
function speckle() {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.fillRect(0, 0, 1024, 1024)
  g.fillStyle = '#08080a'
  let seed = 5
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let k = 0; k < 1500; k++) {
    const [x, y, a, b, t] = [rnd() * 1024, rnd() * 1024, 6 + rnd() * 8, 6 + rnd() * 7, rnd() * 3]
    for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) {
      if (x + dx < -20 || x + dx > 1044 || y + dy < -20 || y + dy > 1044) continue
      g.beginPath(); g.ellipse(x + dx, y + dy, a, b, t, 0, 7); g.fill()
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 8
  return tex
}

export function createLattice() {
  const uniforms = {
    w: { value: REST },
    reach: { value: Math.hypot(COLS * (FULL - REST), middle(FULL) - middle(REST)) },
    speckle: { value: speckle() },
    bands: { value: BANDS.map((c) => new THREE.Color(c)) },
  }
  const material = new THREE.MeshPhysicalMaterial({
    roughness: 0.42, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 jointA, jointB; attribute float along;
        uniform float w; varying vec2 vMove, vPaint; varying float vFace;
        vec2 place(vec3 j, float w) {
          float c = sqrt(${(L1 * L1).toFixed(6)} - w * w);
          float h = sqrt(${(L2 * L2).toFixed(6)} - w * w) - c;
          return vec2(j.x * w, j.y * h + j.z * c - (${ROWS.toFixed(1)} * h + c) * .5);
        }`)
      .replace('#include <beginnormal_vertex>', `
        vec2 pa = place(jointA, w), pb = place(jointB, w);
        vec2 dir = pb - pa; dir = length(dir) > 1e-4 ? normalize(dir) : vec2(1., 0.);
        vec2 side = vec2(-dir.y, dir.x);
        vec2 mid = mix(pa, pb, along);
        vMove = mid - mix(place(jointA, ${REST.toFixed(3)}), place(jointB, ${REST.toFixed(3)}), along);
        // The paint is fixed to each wall, so it travels and turns with it.
        vPaint = (vec2(along * length(pb - pa) + position.x, position.y) + jointA.xy * vec2(.71, .43) + jointB.xy * vec2(.37, .59)) / ${TILE.toFixed(2)};
        vFace = normal.z;
        vec3 objectNormal = vec3(dir * normal.x + side * normal.y, normal.z);`)
      .replace('#include <begin_vertex>', `
        vec3 transformed = vec3(mid + dir * position.x + side * position.y, position.z);`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec3 bands[11]; uniform float reach; uniform sampler2D speckle; varying vec2 vMove, vPaint; varying float vFace;`)
      .replace('#include <color_fragment>', `
        float v = clamp(length(vMove) / reach, 0., .9999) * 11.;
        float edge = fwidth(v) + 1e-4;
        int band = int(floor(v));
        vec3 tint = mix(bands[band], bands[min(band + 1, 10)], smoothstep(1. - edge, 1., fract(v)));
        tint = mix(vec3(texture2D(speckle, vPaint).r) * .9, tint, .84) * mix(.12, 1., texture2D(speckle, vPaint).r);
        diffuseColor.rgb = mix(vec3(.012, .013, .02), tint, smoothstep(.55, .8, vFace));`)
  }
  const mesh = new THREE.Mesh(geometry(), material)
  mesh.frustumCulled = false
  return { mesh, setLoad: (load) => { uniforms.w.value = widthAt(load) } }
}
