import { useLayoutEffect, useRef } from 'react'
import './inside.css'

const whole = [
  'media/inside-roll.webp',
  'img/choco-cup.webp',
  'media/inside-chicken.webp',
]

function ease(value, from, to) {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

export default function Inside({ product, layers }) {
  const scene = useRef(null)
  useLayoutEffect(() => {
    const section = scene.current
    const panel = section.querySelector('.inside-panel')
    const stack = section.querySelector('.inside-layers')
    const rows = [...stack.children]
    const bar = document.querySelector('.shop .bar')
    const motion = matchMedia(
      '(prefers-reduced-motion: reduce), (max-height: 500px)',
    )
    let frame, top, travel, previous
    function render() {
      frame = 0
      if (!travel) return
      const position = (top - section.getBoundingClientRect().top) / travel
      const t = Math.max(0, Math.min(1, position))
      if (t === previous) return
      previous = t
      // The product and the layers share the same centre as they change places.
      const turn = ease(t, 0, 0.34)
      const open = ease(t, 0.16, 0.79)
      section.style.setProperty('--whole', 1 - ease(t, 0.1, 0.35))
      section.style.setProperty('--turn', turn)
      section.style.setProperty('--pieces', ease(t, 0.13, 0.34))
      section.style.setProperty('--open', open)
      rows.forEach((row, i) => {
        const start = 0.43 + (0.32 * i) / (rows.length - 1)
        row.style.setProperty('--reveal', ease(t, start, start + 0.16))
      })
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(render)
    }
    function measure() {
      top = bar.offsetHeight
      section.style.setProperty('--bar-height', top + 'px')
      // If the whole panel cannot fit (e.g. text zoom), keep the list in flow.
      const fixed = motion.matches || panel.offsetHeight > innerHeight - top + 1
      section.classList.toggle('inside-static', fixed)
      travel = fixed ? 0 : section.offsetHeight - panel.offsetHeight
      if (!travel) return
      const offsets = rows.map(
        (row) => (stack.offsetHeight - row.offsetHeight) / 2 - row.offsetTop,
      )
      rows.forEach((row, i) =>
        row.style.setProperty('--offset', offsets[i] + 'px'),
      )
      previous = undefined
      render()
    }
    const observer = new ResizeObserver(measure)
    ;[bar, panel, stack].forEach((node) => observer.observe(node))
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    motion.addEventListener('change', measure)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      motion.removeEventListener('change', measure)
    }
  }, [])

  return (
    <section
      ref={scene}
      className="inside inside-scene"
      aria-labelledby="inside-title"
    >
      <div className="bound inside-panel">
        <div className="inside-copy">
          <h2 id="inside-title">
            Что <em>внутри</em>
          </h2>
          <p>{product.description}</p>
        </div>
        <div className="inside-art" data-layers={layers.length}>
          <img className="inside-whole" src={whole[product.gallery]} alt="" />
          <ol className="inside-layers">
            {layers.map((name, i) => (
              <li key={name}>
                <img
                  src={'media/l' + product.gallery + '-' + i + '.webp'}
                  loading="lazy"
                  alt=""
                />
                <span className="inside-label">{name}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
