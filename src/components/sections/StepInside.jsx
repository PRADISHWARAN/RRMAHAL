import { useEffect, useRef } from 'react'
import { useT } from '../../lib/i18n.js'
import { site } from '../../site.config.js'
import { useStore } from '../../lib/store.js'

/**
 * 5 · Step inside. The glowing doorway is in the 3D scene; this button is
 * the same action for keyboards, screen readers and thumbs.
 * The tour's code starts downloading as this section approaches.
 */
export default function StepInside() {
  const t = useT()
  const c = site.copy.step
  const ref = useRef()

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          import('../tour/Tour.jsx') // prefetch the viewer chunk
          io.disconnect()
        }
      },
      { rootMargin: '120% 0px' }
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  return (
    <section id="step" className="sec sec-step" data-j="6" ref={ref}>
      <div className="frame">
        <div className="col col-step">
          <h2 className="h2">{t(c.title)}</h2>
          <p className="lede">{t(c.body)}</p>
          <button type="button" className="btn-portal" data-magnetic onClick={() => useStore.setState({ tourWanted: true })}>
            <span className="btn-portal-ring" aria-hidden="true" />
            <span>{t(c.cta)}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
