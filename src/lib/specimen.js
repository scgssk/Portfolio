// Draws a lattice specimen with contour colours, in plain WebGL.
// The motion and colours are an illustration: simple smooth functions, not a solver.
import { BANDS_RGB } from './palette'
import { arrowhead, hexagon, buildMesh } from './lattice'

const VERT = `
precision highp float;
attribute vec3 pos; attribute vec3 nor; attribute vec3 att;
uniform mat4 view; uniform float load, widen, halfH, halfW, shadow; uniform vec3 field;
varying vec2 rest; varying vec3 N; varying float value, kind;
void main() {
  float t = clamp(pos.y / halfH, -1., 1.);
  float hold = cos(t * 1.5708);                 // zero at the grips, one in the middle
  float lat = step(att.z, .5);
  float ux = widen * load * pos.x * hold;
  float uy = .085 * load * halfH * t;
  ux += lat * .035 * load * hold * sin(pos.x * 3.14159) * att.x;
  vec3 p = pos;
  if (att.z < 1.5) { p.x += ux * lat; p.y += uy; }
  float nx = ux / (abs(widen) * halfW * .9);
  float ny = uy / (.085 * halfH);
  float strain = .06 + load * (.1 + .24 * hold + .6 * att.x * (.5 + .5 * hold) + .3 * att.y * (.45 + .55 * hold));
  value = dot(field, vec3(.5 + .5 * nx, .5 + .5 * ny, strain));
  rest = pos.xy; N = nor; kind = att.z;
  if (shadow > .5) { p.xy += vec2(.55, -.7); p.z = -1.4 + p.z * .01; }
  gl_Position = view * vec4(p, 1.);
}`

const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec3 bands[11]; uniform vec3 shade; uniform float shadow, dark; uniform mat3 rot;
varying vec2 rest; varying vec3 N; varying float value, kind;
float h1(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float speck(vec2 p, float s) {
  p *= s; vec2 c = floor(p), f = fract(p); float m = 0.;
  for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) {
    vec2 o = vec2(float(i), float(j)); vec2 q = c + o;
    vec2 at = o + vec2(h1(q), h1(q + 7.7));
    float r = .18 + .3 * h1(q + 3.1);
    m = max(m, smoothstep(r, r - .16, length(f - at)));
  }
  return m;
}
void main() {
  if (shadow > .5) { if (kind > 1.5) discard; gl_FragColor = vec4(shade, 1.); return; }
  if (kind > 1.5) { gl_FragColor = vec4(1.); return; }
  vec3 n = normalize(rot * N);
  float lit = max(dot(n, normalize(vec3(-.5, .75, .6))), 0.);
  if (kind > .5) {
    vec3 m = mix(vec3(.13), vec3(.2), dark);
    gl_FragColor = vec4(m * (.65 + lit * .9) , 1.); return;
  }
  if (N.z < .5) {
    float g = mix(.3, .2, dark) + lit * mix(.52, .42, dark);
    gl_FragColor = vec4(vec3(g), 1.); return;
  }
  float v = clamp(value, 0., .9999) * 11.;
  vec3 a = bands[0], b = bands[0];
  float edge = fwidth(v) * .9 + 1e-4;
  float lower = floor(v), blend = smoothstep(1. - edge, 1., fract(v));
  for (int i = 0; i < 11; i++) {
    if (abs(float(i) - lower) < .5) a = bands[i];
    if (abs(float(i) - min(lower + 1., 10.)) < .5) b = bands[i];
  }
  vec3 c = mix(a, b, blend);
  c = mix(c, vec3(.06), .3 * speck(rest, 15.));
  gl_FragColor = vec4(c, 1.);
}`

const cache = {}
function meshFor(type, refs) {
  const key = type + refs
  if (!cache[key]) {
    const lat = type === 'hexagon' ? hexagon() : arrowhead()
    cache[key] = { ...lat, data: buildMesh(lat, { refs }) }
  }
  return cache[key]
}

const FIELDS = { across: [1, 0, 0], along: [0, 1, 0], strain: [0, 0, 1] }

export function createSpecimen(canvas, opts) {
  const { type = 'arrowhead', refs = false, dark = false, shade = null, view = {} } = opts
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, powerPreference: 'low-power' })
  if (!gl || !gl.getExtension('OES_standard_derivatives')) return null

  const prog = gl.createProgram()
  for (const [kind, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(kind)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(s))
      return null
    }
    gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  gl.useProgram(prog)

  const mesh = meshFor(type, refs)
  const count = mesh.data.length / 9
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW)
  ;['pos', 'nor', 'att'].forEach((name, i) => {
    const loc = gl.getAttribLocation(prog, name)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 36, i * 12)
  })
  const U = (n) => gl.getUniformLocation(prog, n)
  const u = Object.fromEntries(['view', 'load', 'field', 'shadow', 'rot'].map((n) => [n, U(n)]))
  gl.uniform3fv(U('bands'), new Float32Array(BANDS_RGB.flat().map((c) => c / 255)))
  gl.uniform1f(U('halfH'), mesh.halfHeight)
  gl.uniform1f(U('halfW'), mesh.halfWidth)
  gl.uniform1f(U('widen'), type === 'hexagon' ? -0.13 : 0.15)
  gl.uniform1f(U('dark'), dark ? 1 : 0)
  if (shade) gl.uniform3fv(U('shade'), shade)
  gl.enable(gl.DEPTH_TEST)

  const { height = 15, yaw = 0, pitch = 0, roll = 0, x = 0, y = 0, width = 0 } = view
  const state = { load: 0, px: 0, py: 0, field: [...FIELDS.across], target: FIELDS.across }

  function matrices() {
    const a = yaw + state.px * 0.16
    const b = pitch + state.py * 0.1
    const [ca, sa, cb, sb, cr, sr] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(roll), Math.sin(roll)]
    // rotation = pitch * yaw * roll, row-major
    const A = [ca, 0, sa, sb * sa, cb, -sb * ca, -cb * sa, sb, cb * ca]
    const Z = [cr, -sr, 0, sr, cr, 0, 0, 0, 1]
    const R = [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => A[i * 3] * Z[j] + A[i * 3 + 1] * Z[3 + j] + A[i * 3 + 2] * Z[6 + j]))
    const aspect = canvas.width / canvas.height
    const f = 4.2                                        // long lens
    const h = Math.max(height, width / aspect)           // world height that must be visible
    const dist = (f * h) / 2
    const P = [f / aspect, f, -(dist + 20) / (dist + 20 - 1), (-2 * (dist + 20)) / (dist + 20 - 1)]
    const M = new Float32Array(16)
    for (let c = 0; c < 4; c++) {
      const v = c < 3 ? [R[c], R[3 + c], R[6 + c]] : [x, y, -dist]
      M[c * 4] = P[0] * v[0]
      M[c * 4 + 1] = P[1] * v[1]
      M[c * 4 + 2] = P[2] * v[2] + (c === 3 ? P[3] : 0)
      M[c * 4 + 3] = -v[2]
    }
    return [M, new Float32Array([R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]])]
  }

  let drawn = false
  function draw() {
    drawn = true
    const [M, R] = matrices()
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniformMatrix4fv(u.view, false, M)
    gl.uniformMatrix3fv(u.rot, false, R)
    gl.uniform1f(u.load, state.load)
    gl.uniform3fv(u.field, state.field)
    for (const s of shade ? [1, 0] : [0]) {
      gl.uniform1f(u.shadow, s)
      gl.drawArrays(gl.TRIANGLES, 0, count)
    }
  }

  return {
    state,
    draw,
    setField(name) {
      state.target = FIELDS[name]
      if (!drawn) state.field = [...state.target]
    },
    resize() {
      const d = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * d))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * d))
    },
  }
}
