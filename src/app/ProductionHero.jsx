import { useEffect, useRef, useState } from 'react'
import workbench from '../static/atelier-hero/workbench-bowl.png'
import './production-hero.css'

function Hand({ side, area, children }) {
  const [engaged, setEngaged] = useState(false)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  function enter() {
    clearTimeout(timer.current)
    setEngaged(true)
  }

  function leave(event) {
    if (event.pointerType === 'touch') {
      timer.current = setTimeout(() => setEngaged(false), 850)
    } else {
      setEngaged(false)
    }
  }

  return (
    <g
      className={engaged ? side + ' engaged' : side}
      onPointerEnter={enter}
      onPointerLeave={leave}
      onPointerCancel={() => setEngaged(false)}
    >
      <g className="hand-entry">
        <g className="hand-photo">
          <use href="#workbench" clipPath={`url(#${side})`} />
          {children}
        </g>
        {/* При въезде зона движется вместе с рукой, при наведении остаётся на месте. */}
        <path className="hand-area" d={area} />
      </g>
    </g>
  )
}

function Flour() {
  const stream = useRef()
  const [grains] = useState(() =>
    Array.from({ length: 60 }, (_, i) => {
      const duration = 0.65 + Math.random() * 0.5
      return {
        cx: 232 + Math.random() * 28,
        cy: 425 + Math.random() * 10,
        r: (i % 5 === 0 ? 1.55 : 0.55) + Math.random() * 0.85,
        style: {
          '--drift': -43 + Math.random() * 57 + 'px',
          '--drop': 165 + Math.random() * 19 + 'px',
          '--duration': duration + 's',
          '--delay': -Math.random() * duration + 's',
        },
      }
    }),
  )

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      entry.target.classList.toggle('is-visible', entry.isIntersecting)
    })
    observer.observe(stream.current)
    return () => observer.disconnect()
  }, [])

  return (
    <g className="flour-entry">
      <use href="#workbench" clipPath="url(#flour-trail)" />
      <g className="flour" ref={stream}>
        {grains.map((grain, i) => <circle key={i} {...grain} />)}
      </g>
    </g>
  )
}

export default function ProductionHero({ open }) {
  const [photoReady, setPhotoReady] = useState(false)

  return (
    <section className="atelier">
      <div className="atelier-copy">
        <h1><span>Делаем руками</span> <em>каждый день</em></h1>
        <p className="atelier-wide">Замешиваем тесто, взбиваем крем и&nbsp;собираем десерты небольшими партиями к&nbsp;каждой поставке.</p>
        <p className="atelier-compact">Десерты и выпечку собирают кондитеры вручную — небольшими партиями к&nbsp;каждой поставке.</p>
        <button className="hero-btn" type="button" onClick={() => open('tasting')}>
          Заказать дегустацию
          <svg className="arrow" aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 12h17M13 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div
        className={photoReady ? 'atelier-scene is-ready' : 'atelier-scene'}
        role="img"
        aria-label="Слева кондитер просеивает муку в миску с венчиком, справа наполняет слоёную трубочку кремом. На деревянном столе тесто, скалка, коржи и пиала малины."
      >
        <svg viewBox="0 0 1586 992" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <image
              id="workbench"
              href={workbench}
              width="1586"
              height="992"
              onLoad={() => setPhotoReady(true)}
            />
            {/* Насадка входит в слой руки до самого крема. Струйка муки появляется отдельно. */}
            <clipPath id="bench">
              <path d="M0 465H165V563H310V465H374V0H1166V623H1254L1281 650Q1282 656 1279 660Q1285 652 1288 657Q1292 660 1292 667L1303 659L1360 610H1586V992H0Z" />
            </clipPath>
            <linearGradient id="wood-join" gradientUnits="userSpaceOnUse" x1="835" x2="915">
              <stop stopColor="white" stopOpacity="0" />
              <stop offset="1" stopColor="white" />
            </linearGradient>
            <mask id="right-of-bench" maskUnits="userSpaceOnUse" x="835" y="0" width="751" height="992">
              <rect x="835" width="751" height="992" fill="url(#wood-join)" />
            </mask>
            <clipPath id="empty-bench">
              <rect x="550" width="360" height="992" />
            </clipPath>
            <clipPath id="dusting">
              <path d="M0 0H380V451H272Q263 451 257 437L237 429Q233 427 233 415L225 409L208 394H0Z" />
            </clipPath>
            <clipPath id="flour-trail">
              <path d="M163 391H208L226 407L238 414L257 433L280 444H312V565H163Z" />
            </clipPath>
            <clipPath id="piping">
              <path d="M1160 0H1586V612H1360L1303 661L1292 669L1279 661L1281 652L1254 625H1160Z" />
            </clipPath>
          </defs>
          <use id="tabletop" href="#workbench" clipPath="url(#bench)" />
          {/* В альбомной ориентации расширяем только пустой участок столешницы. */}
          <use className="bench-extension" href="#workbench" clipPath="url(#empty-bench)" />
          <use className="bench-right" href="#tabletop" mask="url(#right-of-bench)" />
          <Hand side="dusting" area="M0 145Q100 154 220 124Q271 124 347 265L301 457H224L141 362L0 305Z">
            <Flour />
          </Hand>
          <Hand side="piping" area="M1586 98L1453 143L1442 182Q1329 195 1323 374L1343 403L1270 651L1304 660L1490 452L1586 476Z" />
        </svg>
      </div>
    </section>
  )
}
