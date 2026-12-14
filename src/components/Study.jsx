import { useEffect, useMemo, useRef, useState } from 'react'
import { BANDS, BANDS_RGB } from '../lib/palette'
import { T1, T2, LEVELS, bandOf, density, poisson, sensitivity, solutions, stiffness, valid } from '../lib/cell'
import designs from '../data/designs.json'
import { LINKS } from '../data/content'

const PAD = { l: 60, r: 10, t: 12, b: 48 }
const NU = [-5, -0.25]
const clamp = (v, [lo, hi]) => Math.min(hi, Math.max(lo, v))
const fmt = (v, d = 2) => v.toFixed(d).replace('-', '−')

function DesignMap({ line, point, onPick }) {
  const base = useRef(null)
  const wrap = useRef(null)
  const [[w, h], setSize] = useState([600, 520])

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => {
      const width = Math.round(e.contentRect.width)
      setSize([width, Math.round(clamp(width * 0.86, [320, 580]))])
    })
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])

  const iw = w - PAD.l - PAD.r
  const ih = h - PAD.t - PAD.b
  const X = (t) => PAD.l + ((t - T1[0]) / (T1[1] - T1[0])) * iw
  const Y = (t) => PAD.t + (1 - (t - T2[0]) / (T2[1] - T2[0])) * ih

  useEffect(() => {
    const c = base.current
    const d = Math.min(devicePixelRatio || 1, 2)
    c.width = iw * d
    c.height = ih * d
    const g = c.getContext('2d')
    const img = g.createImageData(c.width, c.height)
    for (let j = 0, o = 0; j < c.height; j++) {
      const t2 = T2[1] - ((j + 0.5) / c.height) * (T2[1] - T2[0])
      for (let i = 0; i < c.width; i++, o += 4) {
        const t1 = T1[0] + ((i + 0.5) / c.width) * (T1[1] - T1[0])
        const rgb = valid(t1, t2) ? BANDS_RGB[bandOf(poisson(t1, t2))] : [226, 226, 225]
        img.data.set([...rgb, 255], o)
      }
    }
    g.putImageData(img, 0, 0)
  }, [iw, ih])

  const pick = (e) => {
    if (e.type === 'pointermove' && !e.buttons) return
    const b = wrap.current.getBoundingClientRect()
    const t1 = clamp(T1[0] + ((e.clientX - b.left - PAD.l) / iw) * (T1[1] - T1[0]), T1)
    const t2 = clamp(T2[1] - ((e.clientY - b.top - PAD.t) / ih) * (T2[1] - T2[0]), T2)
    if (valid(t1, t2)) onPick(t1, t2)
  }
  const path = line.map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(' ')

  return (
    <div className="map" ref={wrap} style={{ height: h }}>
      <canvas ref={base} style={{ left: PAD.l, top: PAD.t, width: iw, height: ih }} aria-hidden="true" />
      <svg width={w} height={h} onPointerDown={pick} onPointerMove={pick} role="img"
        aria-label="Map of Poisson’s ratio for every pair of cell angles, with the 284 designs from the study and the line of designs that meet the target">
        {designs.map(([a, b], i) => <circle key={i} cx={X(a)} cy={Y(b)} r="2.1" className="dot" />)}
        <polyline className="iso-under" points={path} />
        <polyline className="iso" points={path} />
        <circle cx={X(point[0])} cy={Y(point[1])} r="11" className="pin" />
        {[40, 50, 60, 70, 80].map((t) => (
          <text key={t} x={X(t)} y={h - 28} textAnchor={t === 80 ? 'end' : 'middle'}>{t}°</text>
        ))}
        {[10, 20, 30, 40, 50].map((t) => <text key={t} x={PAD.l - 8} y={Y(t) + 5} textAnchor="end">{t}°</text>)}
        <text x={PAD.l + iw / 2} y={h - 6} textAnchor="middle">Angle θ₁, short walls</text>
        <text transform={`translate(14 ${PAD.t + ih / 2}) rotate(-90)`} textAnchor="middle">Angle θ₂, long walls</text>
      </svg>
    </div>
  )
}

function Cells({ t1, t2 }) {
  const cot = (t) => 1 / Math.tan((t * Math.PI) / 180)
  const c1 = cot(t1)
  const H = cot(t2) - c1
  let d = ''
  for (let k = -Math.ceil(6 / H) - 1; k <= Math.ceil(6 / H); k++) {
    for (const top of [c1, H + c1]) {
      for (let i = -5; i <= 5; i++) d += `${i === -5 ? 'M' : 'L'}${2 * i - 1} ${-k * H}L${2 * i} ${-(k * H + top)}`
    }
  }
  const band = bandOf(poisson(t1, t2))
  const ink = band > 2 && band < 9 ? '#111' : '#fff'
  return (
    <svg className="cells" viewBox="-3 -2.4 6 4.8" preserveAspectRatio="xMidYMid slice" style={{ background: BANDS[band] }}
      role="img" aria-label={`The lattice for angles ${t1.toFixed(0)} and ${t2.toFixed(0)} degrees`}>
      <path d={d} fill="none" stroke={ink} strokeWidth=".13" strokeLinejoin="round" />
    </svg>
  )
}

export default function Study() {
  const [nu, setNu] = useState(-1)
  const [along, setAlong] = useState(0.36)
  const line = useMemo(() => solutions(nu), [nu])
  const [t1, t2] = line[Math.round(along * (line.length - 1))]

  const onPick = (a, b) => {
    const v = clamp(poisson(a, b), NU)
    const l = solutions(v)
    let k = 0
    l.forEach((q, i) => { if (Math.abs(q[0] - a) < Math.abs(l[k][0] - a)) k = i })
    setNu(v)
    setAlong(k / (l.length - 1))
  }

  const [E, rho, drift] = [stiffness(t1, t2), density(t1, t2), sensitivity(t1, t2)]
  const meters = [
    ['Relative stiffness', fmt(E), E / 2.5],
    ['Density, share of solid material', `${fmt(rho * 100, 1)}%`, rho / 0.4],
    ['Drift for each degree of error', fmt(drift, 3), drift / 0.25],
  ]

  return (
    <section className="study" id="study">
      <div className="intro">
        <h2>Choose the behaviour first, then find the shape</h2>
        <p>Poisson’s ratio says how much a material narrows when pulled. For an auxetic it is negative. Getting that number from a shape takes one equation. Going the other way is harder, because a whole line of different shapes gives the same answer.</p>
        <p>My study trains a random forest on 284 double-arrowhead designs and reads its trees backwards to find that line. It then ranks the results by stiffness, weight and tolerance to manufacturing error.</p>
      </div>

      <div className="tool">
        <div>
          <DesignMap line={line} point={[t1, t2]} onPick={onPick} />
          <p className="note">Colour shows Poisson’s ratio, from {fmt(LEVELS.at(-1))} and above (blue) to {fmt(LEVELS[0], 0)} and below (red). Dots are the 284 designs in the study. Every point on the white line meets the target. Click or drag on the map to choose a design.</p>
        </div>
        <div className="tool-side">
          <Cells t1={t1} t2={t2} />
          <div className="sliders">
            <label>
              <span>Target Poisson’s ratio <output>{fmt(nu)}</output></span>
              <input id="target" type="range" min={NU[0]} max={NU[1]} step="0.01" value={nu} onChange={(e) => setNu(+e.target.value)} />
            </label>
            <label>
              <span>Move along the line <output>{t1.toFixed(0)}° and {t2.toFixed(0)}°</output></span>
              <input id="along" type="range" min="0" max="1" step="0.005" value={along} onChange={(e) => setAlong(+e.target.value)} />
            </label>
          </div>
          <dl className="meters">
            {meters.map(([k, v, f]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd><dd className="meter" style={{ '--f': clamp(f, [0, 1]) }} aria-hidden="true" /></div>
            ))}
          </dl>
        </div>
      </div>

      <div className="results">
        <p><strong>0.991</strong> R² on 57 designs the model had not seen, after training on 227</p>
        <p><strong>1,687</strong> proposed designs re-checked against the exact equation, all within the target band</p>
        <div>
          <p>The data comes from a published closed-form model (Qiao and Chen, 2015), and the method adapts RIGID (Chen et al., 2024). The work is computational. The tool above uses the equations directly.</p>
          <p className="actions"><a className="button" href={LINKS.study}>Code and data</a> <a className="link" href={LINKS.notebook}>Open the notebook</a></p>
        </div>
      </div>
    </section>
  )
}
