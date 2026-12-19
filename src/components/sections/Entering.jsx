import { useT } from '../../lib/i18n.js'
import { useStore } from '../../lib/store.js'
import { site } from '../../site.config.js'

/** 2 · Entering — under the thoranam, petals in the air, bells to ring. */
export default function Entering() {
  const t = useT()
  const c = site.copy.entering
  const simple = useStore((s) => s.simple)
  return (
    <section id="entering" className="sec sec-entering" data-j="1">
      <div className="frame">
        <div className="col col-right">
          <h2 className="h2">{t(c.title)}</h2>
          <p className="lede">{t(simple ? site.address.landmark : c.body)}</p>
          <p className="hint hint-pointer">{t(c.hintPointer)}</p>
          <p className="hint hint-touch">{t(c.hintTouch)}</p>
        </div>
      </div>
    </section>
  )
}
