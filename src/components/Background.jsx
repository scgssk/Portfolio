import { AWARDS, EDUCATION, EXPERIENCE, LINKS, PAPERS, SKILLS } from '../data/content'

const Rows = ({ title, items }) => (
  <>
    <h2>{title}</h2>
    <ul className="rows">
      {items.map((r) => (
        <li key={r.what}>
          <h3>{r.link ? <a href={r.link}>{r.what}</a> : r.what}</h3>
          <p className="where">{r.where}{r.when && <span>{r.when}</span>}</p>
          <p>{r.text}{r.site && <><br /><a href={r.site}>{r.site.replace('https://', '')}</a></>}</p>
        </li>
      ))}
    </ul>
  </>
)

export default function Background() {
  return (
    <section className="background" id="background">
      <div className="over">
        <Rows title="Education" items={EDUCATION} />
        <Rows title="Experience" items={EXPERIENCE} />
        <Rows title="Papers" items={PAPERS} />
        <Rows title="Awards" items={AWARDS} />
        <h2>Skills</h2>
        <dl className="skills">
          {SKILLS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <p className="go"><a href={LINKS.resume}>Resume (PDF)</a><a href={LINKS.certificates}>Certificates</a></p>
      </div>
    </section>
  )
}
