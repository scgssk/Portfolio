import { PROJECTS } from '../data/content'

export default function Work() {
  return (
    <section className="work" id="work">
      <h2 className="over">Things I have built</h2>
      {PROJECTS.map((p) => (
        <article key={p.name} data-beads={p.art} data-accent={p.accent}>
          <div className="over">
            <h3>{p.name}</h3>
            <p>{p.text}</p>
            <p className="tools">{p.tools}</p>
            <p className="go">
              <a href={p.link} aria-label={`${p.name} code on GitHub`}>Code</a>
              {p.demo && <a href={p.demo} aria-label={`Try ${p.name}`}>Try it</a>}
            </p>
          </div>
        </article>
      ))}
    </section>
  )
}
