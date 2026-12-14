import Specimen from './Specimen'
import { useLoad } from '../lib/useLoad'

const view = { height: 13.6, width: 13.4 }
const AUX = { type: 'arrowhead', refs: true, dark: true, view }
const HEX = { type: 'hexagon', refs: true, dark: true, view }

export default function Compare() {
  const load = useLoad(0.8)
  return (
    <section className="compare">
      <h2>Pull most things and they get thinner. An auxetic gets wider.</h2>
      <div className="pair">
        <figure>
          <Specimen load={load} options={HEX} label="An ordinary honeycomb narrowing in the middle when pulled" />
          <figcaption><strong>Ordinary honeycomb</strong> The walls swing inwards, so the middle narrows.</figcaption>
        </figure>
        <figure>
          <Specimen load={load} options={AUX} label="An auxetic arrowhead lattice widening in the middle when pulled" />
          <figcaption><strong>Double arrowhead</strong> The arrowheads open like umbrellas, so the middle widens.</figcaption>
        </figure>
      </div>
      <label className="pull">
        <span>Pull both</span>
        <input id="compare-pull" type="range" min="0" max="1" step="0.005" defaultValue="0.8"
          onInput={(e) => load.set(+e.target.value)} />
      </label>
      <p className="note">Dashed lines mark the original width. The lattices and colours on this page are illustrations in the style of a digital image correlation (DIC) strain map, not measured data.</p>
    </section>
  )
}
