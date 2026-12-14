import { EDUCATION, EXPERIENCE, LINKS, SKILLS } from '../data/content'

export default function Background() {
  return (
    <section className="background" id="background">
      <div>
        <h2>Experience</h2>
        <ol>
          {EXPERIENCE.map((e) => (
            <li key={e.role}>
              <h3>{e.role}</h3>
              <p className="where">{e.place} {e.when && <time>{e.when}</time>}</p>
              <p>{e.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <h2>Education</h2>
        <div className="degree">
          <p className="grade"><strong>{EDUCATION.grade}</strong> CGPA out of 10</p>
          <h3>{EDUCATION.degree}</h3>
          <p className="where">{EDUCATION.place} <time>{EDUCATION.when}</time></p>
        </div>
        <h2>Skills</h2>
        <dl>{SKILLS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <p className="actions">
          <a className="button" href={LINKS.resume}>Resume (PDF)</a> <a className="link" href={LINKS.certificates}>Certificates</a>
        </p>
      </div>
    </section>
  )
}
