import { useEffect, useRef, useState } from 'react'
import Work from './components/Work'
import Background from './components/Background'
import Contact from './components/Contact'
import { INTRO, LINKS, RESEARCH } from './data/content'

export default function App() {
  const canvas = useRef(null)
  const hold = useRef(false)
  const [flat, setFlat] = useState(false)
  const [away, setAway] = useState(false)

  // The 3D code loads after the text, so the page is readable straight away.
  useEffect(() => {
    let stop
    let gone = false
    import('./lib/stage')
      .then(({ createStage }) => { if (!gone) stop = createStage(canvas.current, hold) })
      .catch((err) => { console.error('3D is not available:', err); setFlat(true) })
    return () => { gone = true; stop?.() }
  }, [])

  // The menu steps aside while reading down the page, and comes back on the way up.
  useEffect(() => {
    let last = scrollY
    const read = () => {
      if (Math.abs(scrollY - last) < 6) return
      setAway(scrollY > last && scrollY > 120)
      last = scrollY
    }
    addEventListener('scroll', read, { passive: true })
    return () => removeEventListener('scroll', read)
  }, [])

  const pull = (on) => () => { hold.current = on }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <canvas ref={canvas} className="stage" aria-hidden="true" />
      <header className={away ? 'away' : ''}>
        <nav aria-label="Main">
          <a className="mark" href="#top" aria-label="Back to top"><img src="/ssklogo-small.png" width="40" height="40" alt="" /></a>
          <a href="#research">Research</a>
          <a href="#work">Work</a>
          <a href="#background">Background</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <main id="main">
        <section className={flat ? 'hero flat' : 'hero'} id="top">
          <div className="sky" />
          <div className="copy">
            <div className="intro">
              <dl>
                {INTRO.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
              <p>
                <a href="#work">See my work</a>
                <button type="button" onPointerDown={pull(true)} onPointerUp={pull(false)} onPointerLeave={pull(false)} onPointerCancel={pull(false)}
                  onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') hold.current = true }} onKeyUp={pull(false)} onBlur={pull(false)}
                  onContextMenu={(e) => e.preventDefault()}>Hold to stretch</button>
              </p>
            </div>
            <h1>S C G Sree Soorya Kumar</h1>
          </div>
        </section>
        <section className="research" id="research" data-beads="sea">
          <div className="over">
            <h2>{RESEARCH.line}</h2>
            <img src="/me.webp" width="1023" height="1537" loading="lazy" alt="Portrait of S C G Sree Soorya Kumar" />
            <div className="facts">
              <p>{RESEARCH.detail}<small>{RESEARCH.school}</small></p>
              <p>{RESEARCH.about}</p>
            </div>
          </div>
        </section>
        <Work />
        <Background />
        <Contact />
      </main>
      <footer>
        <div className="over">
          <p>S C G Sree Soorya Kumar</p>
          <p><a href={LINKS.github}>GitHub</a> <a href={LINKS.linkedin}>LinkedIn</a> <a href={LINKS.resume}>Resume</a></p>
        </div>
      </footer>
    </>
  )
}
