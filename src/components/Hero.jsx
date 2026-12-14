import { useCallback, useEffect, useRef, useState } from 'react'
import Specimen from './Specimen'
import { useLoad } from '../lib/useLoad'
import { BANDS } from '../lib/palette'
import { LINKS } from '../data/content'

// id, button label, name of the low end of the scale, name of the high end
const FIELDS = [
  ['strain', 'Strain', 'Low', 'High'],
  ['across', 'Sideways movement', 'Left', 'Right'],
  ['along', 'Vertical movement', 'Down', 'Up'],
]
const SCENE = {
  type: 'arrowhead',
  shade: [0.765, 0.77, 0.77],
  view: { height: 11.6, width: 12.4, yaw: -0.3, pitch: 0.08, roll: -0.05, x: -0.1 },
}
const REST = 0.85

export default function Hero() {
  const load = useLoad(0)
  const [field, setField] = useState(FIELDS[0])
  const name = useRef(null)
  const slider = useRef(null)
  const touched = useRef(false)

  // Pull the specimen once when the page opens.
  useEffect(() => {
    const apply = (v) => {
      load.set(v)
      if (slider.current) slider.current.value = v
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply(REST)
      return
    }
    const begin = performance.now() + 500
    let frame = 0
    const step = (now) => {
      if (touched.current) return
      const t = Math.min(1, Math.max(0, (now - begin) / 2200))
      apply(REST * (1 - (1 - t) ** 3))
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [load])

  // The name gets wider as the specimen does.
  const widen = useCallback((v) => {
    name.current?.style.setProperty('--wide', `${(96 + v * 29).toFixed(1)}%`)
  }, [])

  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <h1 ref={name}><span>S C G Sree</span> <span>Soorya</span> <span>Kumar</span></h1>
        <p className="lede">I use AI to design auxetic metamaterials: structures that get wider when you pull them. I also build web and mobile apps.</p>
        <p className="actions">
          <a className="button" href="#study">See the research</a>
          <a className="link" href={LINKS.resume}>Resume (PDF)</a>
        </p>
      </div>

      <div className="hero-figure">
        <Specimen load={load} field={field[0]} options={SCENE} onLoad={widen}
          label="A double-arrowhead lattice being pulled between two grips. It widens in the middle, and coloured contour bands show the movement." />
      </div>

      <div className="hero-controls">
        <label className="pull">
          <span>Pull the lattice</span>
          <input ref={slider} id="hero-pull" type="range" min="0" max="1" step="0.005" defaultValue="0"
            onInput={(e) => { touched.current = true; load.set(+e.target.value) }} />
        </label>
        <div className="fields" role="group" aria-label="What the colours show">
          {FIELDS.map((f) => (
            <button key={f[0]} type="button" aria-pressed={f === field} onClick={() => setField(f)}>{f[1]}</button>
          ))}
        </div>
        <div className="scale">
          <span>{field[2]}</span>
          <i aria-hidden="true">{BANDS.map((c) => <b key={c} style={{ background: c }} />)}</i>
          <span>{field[3]}</span>
        </div>
      </div>
    </section>
  )
}
