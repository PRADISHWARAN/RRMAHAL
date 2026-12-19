import { useT } from '../../lib/i18n.js'
import { useStore } from '../../lib/store.js'
import { site } from '../../site.config.js'
import { DateLink, Icon, SectionLink, TourButton } from '../Controls.jsx'

export default function Arrival() {
  const t = useT()
  const simple = useStore((s) => s.simple)
  const c = site.copy.arrival
  const name = t(site.hall.name)
  const split = name.lastIndexOf(' ')

  return (
    <section id="arrival" className="sec sec-arrival" data-j="0">
      <div className="frame">
        <div className="arrival-copy">
          <p className="kicker">{t(c.kicker)}</p>
          <h1 className="hall-name">
            {name.slice(0, split)} <span>{name.slice(split + 1)}</span>
          </h1>
          <ul className="highlights">
            {c.highlights.map((item) => <li key={item.en}>{t(item)}</li>)}
          </ul>
          <div className="arrival-actions">
            <DateLink />
            {simple ? <SectionLink className="action" to="spaces">{t(site.copy.spaces.title)}</SectionLink> : <TourButton />}
          </div>
        </div>
        <SectionLink to="entering" className="cue"><Icon name="down" />{t(c.cue)}</SectionLink>
      </div>
    </section>
  )
}
