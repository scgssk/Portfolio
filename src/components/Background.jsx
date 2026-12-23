import { AWARDS, EDUCATION, EXPERIENCE, LINKS, PAPERS, SKILLS } from '../data/content'

const Entry = ({ r }) => (
  <div className="entry" data-from={r.from} data-to={r.to}>
    <div className="card">
      <h3>{r.what}</h3>
      <p className="where">{r.where}<span>{r.when}</span></p>
      <p>{r.text}{r.site && <><br /><a href={r.site}>{r.site.replace('https://', '')}</a></>}</p>
    </div>
  </div>
)

// Work that began during a course sits beside that course.
const during = (e, i) => EXPERIENCE.filter((w) => w.from >= e.from && (i === 0 || w.from < EDUCATION[i - 1].from))

const Records = ({ title, items }) => (
  <div className="group">
    <h2>{title}</h2>
    <ul>
      {items.map((r) => (
        <li key={r.what} data-art={r.art}>
          <div className="card">
            <h3>{r.link ? <a href={r.link}>{r.what}</a> : r.what}</h3>
            <p className="where">{r.where}<span>{r.when}</span></p>
            <p>{r.text}</p>
          </div>
        </li>
      ))}
    </ul>
  </div>
)

// On phones each .card is pinned under the 3D and its .entry or li only gives it scrolling room.
// The empty .mast, .screen and .keys boxes only reserve space: src/lib/plates.js draws into them.
export default function Background() {
  return (
    <section className="background" id="background">
      <div className="years">
        <div className="mast" />
        <p className="month" aria-hidden="true" />
        <div className="lead over">
          <div><h2>Education</h2><p>One blue plate for every month of study.</p></div>
          <div><h2>Experience</h2><p>One black plate for every month of work.</p></div>
        </div>
        {EDUCATION.map((e, i) => (
          <div className="span over" key={e.what}>
            <div className="study"><Entry r={e} /></div>
            <div className="jobs">{during(e, i).map((w) => <Entry key={w.what} r={w} />)}</div>
          </div>
        ))}
      </div>

      <div className="records">
        <div className="list over">
          <Records title="Papers" items={PAPERS} />
          <Records title="Awards" items={AWARDS} />
        </div>
        <div className="screen" />
      </div>

      <div className="skills">
        <h2 className="over">Skills</h2>
        <div className="keys" />
        <dl className="over">
          {SKILLS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <p className="go over"><a href={LINKS.resume}>Resume (PDF)</a><a href={LINKS.certificates}>Certificates</a></p>
      </div>
    </section>
  )
}
