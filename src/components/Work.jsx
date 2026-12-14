import Flow from './Flow'
import { SIMULATION, SOFTWARE } from '../data/content'

export function Simulation() {
  return (
    <section className="simulation" id="projects">
      <h2>The same approach, applied to fluids</h2>
      {SIMULATION.map((p) => (
        <article key={p.name}>
          <Flow kind={p.flow} label={p.flow === 'airfoil' ? 'Contour bands of air speed around an airfoil' : 'Contour bands of flow speed around a cylinder'} />
          <div>
            <h3>{p.name}</h3>
            <p>{p.text}</p>
            {p.facts?.map(([n, t]) => <p className="fact" key={n}><strong>{n}</strong> {t}</p>)}
            {p.bars && (
              <div className="bars">
                <p>{p.barNote}</p>
                {p.bars.map(([n, v]) => (
                  <div key={n}><span>{n}</span><i style={{ width: `${(v / 9.3) * 100}%` }} /><b>{v}%</b></div>
                ))}
              </div>
            )}
            <a className="link" href={p.link}>View the code</a>
          </div>
        </article>
      ))}
      <p className="note">The two pictures are illustrations of ideal flow, not output from the projects.</p>
    </section>
  )
}

export function Software() {
  return (
    <section className="software">
      <h2>Apps and tools</h2>
      <ul>
        {SOFTWARE.map((p) => (
          <li key={p.name}>
            <h3>{p.name}</h3>
            <p>{p.text}</p>
            <p className="tools">{p.tools}</p>
            <p className="go">
              <a className="link" href={p.link} aria-label={`${p.name} code`}>Code</a>
              {p.demo && <a className="link" href={p.demo} aria-label={`Try ${p.name}`}>Try it</a>}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
