import Hero from './components/Hero'
import Compare from './components/Compare'
import Study from './components/Study'
import { Simulation, Software } from './components/Work'
import Background from './components/Background'
import Contact from './components/Contact'
import { LINKS } from './data/content'

export default function App() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header>
        <a href="#top"><img src="/ssklogo.png" width="46" height="46" alt="SSK, back to top" /></a>
        <nav aria-label="Main">
          <a href="#study">Research</a>
          <a href="#projects">Projects</a>
          <a href="#background">Background</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <main id="main">
        <Hero />
        <Compare />
        <Study />
        <Simulation />
        <Software />
        <Background />
        <Contact />
      </main>
      <footer>
        <p>S C G Sree Soorya Kumar</p>
        <p><a href={LINKS.github}>GitHub</a> <a href={LINKS.linkedin}>LinkedIn</a> <a href={LINKS.resume}>Resume</a></p>
      </footer>
    </>
  )
}
