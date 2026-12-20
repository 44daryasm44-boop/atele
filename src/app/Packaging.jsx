import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import './packaging.css'

// Each pair of strokes starts at the edge of the photographed package.
// The stage has a different crop on narrow screens.
const notes = {
  chocolate: {
    text: ['Виден каждый слой', 'Подавайте прямо в стакане'],
    wide: ['M270 218 C231 212 211 176 219 135', 'M446 302 C455 337 484 356 520 353'],
    narrow: ['M110 263 C74 230 84 179 110 157', 'M277 345 C316 365 331 407 303 438'],
  },
  'prague-pack': {
    text: ['Глазурь под защитой', 'Лоток точно по форме кусочка'],
    wide: ['M288 207 C240 206 201 178 207 135', 'M492 301 C493 330 520 355 552 353'],
    narrow: ['M135 248 C94 235 85 187 110 157', 'M298 361 C334 377 332 413 303 438'],
  },
  'cones-pack': {
    text: ['Весь набор на виду', 'Три трубочки в одной коробке'],
    wide: ['M244 181 C222 178 202 158 207 135', 'M477 321 C490 345 515 355 542 353'],
    narrow: ['M93 225 C72 205 89 175 110 157', 'M296 353 C326 368 330 412 303 438'],
  },
  'roll-pack': {
    text: ['Меренге не тесно', 'Начинку видно без распаковки'],
    wide: ['M312 191 C260 200 203 186 207 135', 'M433 321 C456 357 495 357 525 353'],
    narrow: ['M137 252 C95 237 78 189 110 157', 'M256 367 C294 356 341 402 303 438'],
  },
  'croissant-pack': {
    text: ['Узор виден сквозь плёнку', 'С собой без лишней коробки'],
    wide: ['M225 193 C208 181 192 155 201 135', 'M476 300 C490 333 514 356 551 353'],
    narrow: ['M78 193 Q80 172 110 157', 'M301 355 C332 379 332 414 303 438'],
  },
}

function Arrows({ narrow, paths }) {
  // Finish each stroke with two loose pen strokes for the arrowhead.
  const tips = narrow
    ? [' q-9 2 -16 3 q9 -1 16 -3 q-2 7 -1 15', ' q2 -7 2 -15 q0 9 -2 15 q9 -2 16 -2']
    : [' q-6 7 -11 11 q6 -5 11 -11 q2 8 6 14', ' q-7 -4 -13 -10 q6 6 13 10 q-6 5 -11 10']
  return (
    <svg
      className={narrow ? 'pack-arrows-mobile' : 'pack-arrows-wide'}
      viewBox={narrow ? '0 0 390 472' : '0 0 720 470'}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {paths.map((path, i) => <path key={i} pathLength="1" d={path + tips[i]} />)}
    </svg>
  )
}

const activePhoto = (stage) =>
  stage?.querySelector('[aria-pressed="true"] img')?.dataset.photo

export default function Packaging() {
  const stage = document.querySelector('.pack-stage')
  const [active, setActive] = useState(() => activePhoto(stage))
  const [inView, setInView] = useState(false)

  useEffect(() => {
    if (!stage) return
    const changes = new MutationObserver(() => setActive(activePhoto(stage)))
    changes.observe(stage, { subtree: true, attributeFilter: ['aria-pressed'] })
    const visibility = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting)
    }, { rootMargin: '-80px 0px' })
    visibility.observe(stage.parentElement)
    return () => {
      changes.disconnect()
      visibility.disconnect()
    }
  }, [stage])

  useEffect(() => {
    const buttons = document.querySelectorAll('.accord button')
    function expand(event) {
      if (event.type === 'pointerenter' && event.pointerType !== 'mouse') return
      if (this.getAttribute('aria-expanded') === 'true') return
      buttons.forEach((button) =>
        button.setAttribute('aria-expanded', button === this),
      )
    }
    buttons.forEach((button) => {
      button.addEventListener('pointerenter', expand)
      button.addEventListener('focus', expand)
    })
    return () => {
      buttons.forEach((button) => {
        button.removeEventListener('pointerenter', expand)
        button.removeEventListener('focus', expand)
      })
    }
  }, [])

  if (!stage) return null
  return createPortal(
    <div className="pack-writing" data-visible={inView}>
      {Object.entries(notes).map(([photo, { text, wide, narrow }]) => (
        <div key={photo} id={'note-' + photo} className="pack-note" aria-hidden={photo !== active}>
          <Arrows paths={wide} />
          <Arrows paths={narrow} narrow />
          <p>{text[0]}</p>
          <p>{text[1]}</p>
        </div>
      ))}
    </div>,
    stage.parentElement,
  )
}
