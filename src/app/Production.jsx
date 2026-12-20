import { useEffect, useRef, useState } from 'react'
import points from './points.json'
import list from './products.json'
import { Pick, Facts } from './Shop'
import ProductionHero from './ProductionHero'
import './production.css'

const clamp = (x) => Math.max(0, Math.min(x, 1))
function Trifles() {
  const scene = useRef(),
    canvas = useRef(),
    label = useRef()
  useEffect(() => {
    const el = scene.current,
      c = canvas.current,
      ctx = c.getContext('2d')
    const cup = new Image(),
      large = new Image()
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame
    function paint() {
      frame = 0
      if (!cup.naturalWidth || !large.naturalWidth) return
      const rect = el.getBoundingClientRect()
      const panel = el.firstElementChild.getBoundingClientRect()
      // Measure actual sticky travel, including the inset on tall screens.
      const t = motion.matches
        ? 1
        : clamp(
            (panel.top - rect.top) / Math.max(1, rect.height - panel.height),
          )
      const a = clamp(t / 0.25),
        ease = a * a * (3 - 2 * a)
      const count = Math.floor(965 * clamp((t - 0.25) / 0.66)) + 1
      ctx.clearRect(0, 0, c.width, c.height)
      ctx.save()
      ctx.scale(2, 2)
      const w = 310 - 293 * ease
      ctx.drawImage(
        ease === 1 ? cup : large,
        497 - 408 * ease - w / 2,
        195 + 184 * ease - w / 2,
        w,
        w,
      )
      for (let i = 1; i < count; i++) {
        const [x, y] = points[i],
          v = clamp((count - i) / 24 + t ** 40)
        ctx.globalAlpha = v
        ctx.drawImage(cup, x, y + (1 - v) * 42, 17, 17)
      }
      ctx.restore()
      label.current.textContent = count
      el.style.setProperty('--end', clamp((t - 0.88) / 0.1))
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    large.onload = cup.onload = queue
    large.src = 'img/choco-cup.webp'
    cup.src = 'media/cup.png'
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    motion.addEventListener('change', queue)
    return () => {
      large.onload = cup.onload = null
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      motion.removeEventListener('change', queue)
    }
  }, [])
  return (
    <section className="story" ref={scene}>
      <div>
        <h2>
          Одни&nbsp;из&nbsp;первых в&nbsp;Нижнем
          <br />
          <em>с трайфлом в стакане</em>
        </h2>
        <figure>
          <canvas
            ref={canvas}
            width="1988"
            height="782"
            aria-label="966 трайфлов за сентябрь"
          />
          <figcaption>первый — 2020</figcaption>
        </figure>
        <em ref={label}>1</em>
        <div>
          <h3>трайфлов за сентябрь</h3>Делаем трайфлы в стакане с 2020 года
        </div>
      </div>
    </section>
  )
}
const day = [
  [
    '05:00',
    'Замес и выпечка',
    'Замешиваем тесто, печём коржи, меренгу и брауни',
    'media/dough.webp',
    'Замес',
  ],
  [
    '07:00',
    'Кремы и сборка',
    'Варим кремы и собираем десерты вручную, слой за слоем',
    'media/day0.webp',
    'Кремы',
  ],
  [
    '09:00',
    'Упаковка',
    'Раскладываем по стаканам и коробкам, клеим наклейки с составом',
    'media/day1.webp',
  ],
  [
    '10:00',
    'Приём заказов',
    'Принимаем заявки кофеен на завтра',
    'media/day2.webp',
    'Заказы',
  ],
  [
    'до 14:00',
    'Доставка',
    'Развозим заказы по графику поставок',
    'media/day3.webp',
  ],
]
const dayInterval = 6000
const nextStep = (current) => (current + 1) % day.length
const previousStep = (current) => (current + day.length - 1) % day.length
const reducedMotion = '(prefers-reduced-motion: reduce)'

function WorkshopDay() {
  const section = useRef(null)
  const [step, go] = useState(0)
  const [paused, setPaused] = useState(() => matchMedia(reducedMotion).matches)
  const [inView, setInView] = useState(false)
  const running = inView && !paused

  function pauseOnKeyboardFocus(event) {
    if (event.currentTarget.matches(':focus-visible')) setPaused(true)
  }

  useEffect(() => {
    let visible = false
    const motion = matchMedia(reducedMotion)
    const updateVisibility = () => setInView(visible && !document.hidden)
    const updateMotion = () => setPaused(motion.matches)
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.3
        updateVisibility()
      },
      { threshold: 0.3 },
    )
    observer.observe(section.current)
    document.addEventListener('visibilitychange', updateVisibility)
    motion.addEventListener('change', updateMotion)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', updateVisibility)
      motion.removeEventListener('change', updateMotion)
    }
  }, [])

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => go(nextStep), dayInterval)
    return () => clearTimeout(timer)
  }, [running, step])

  return (
    <section className="day" ref={section} aria-labelledby="day-heading">
      {day.map(([, title, , photo], i) => (
        <img
          key={title}
          alt=""
          src={photo}
          loading="lazy"
          className={step === i ? 'active' : ''}
        />
      ))}
      <button
        type="button"
        className="day-side day-prev"
        aria-label="Предыдущий этап"
        onFocus={pauseOnKeyboardFocus}
        onClick={() => go(previousStep)}
      />
      <button
        type="button"
        className="day-side day-next"
        aria-label="Следующий этап"
        onFocus={pauseOnKeyboardFocus}
        onClick={() => go(nextStep)}
      />
      <div className="bound">
        <h3 id="day-heading">Один день цеха</h3>
        <button
          type="button"
          className="day-toggle"
          aria-label={
            paused ? 'Включить смену этапов' : 'Приостановить смену этапов'
          }
          onClick={() => setPaused(!paused)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d={paused ? 'M5 2L16 9 5 16Z' : 'M4 3H7V15H4ZM11 3H14V15H11Z'}
            />
          </svg>
        </button>
        <header key={step} className="day-copy">
          <em>{day[step][0]}</em>
          <h2>{day[step][1]}</h2>
          <p>{day[step][2]}</p>
        </header>
        <div
          className="day-timeline"
          data-running={running}
          style={{ '--day-interval': dayInterval + 'ms' }}
        >
          {day.map(([time, name, , , shortName], i) => (
            <button
              type="button"
              key={time}
              aria-label={time + ' ' + name}
              aria-pressed={i === step}
              onFocus={pauseOnKeyboardFocus}
              onClick={() => go(i)}
            >
              {time} <span className="day-title">{name}</span>
              <span className="day-short">{shortName || name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

const checks = [
  [
    'Сырьё',
    'Для большинства десертов берём сливки, шоколад, яйца и сливочное масло. Следим, чтобы жирность масла была 82,5 %.',
  ],
  [
    'Рецептуры',
    'Взвешиваем ингредиенты по технологической карте, чтобы вкус десерта оставался таким же, как на дегустации.',
  ],
  [
    'Проверка партии',
    'Перед упаковкой технолог пробует десерт из каждой партии.',
  ],
  [
    'Температура',
    'Поддерживаем температуру +2…+6 °C на всём пути от цеха до вашей витрины.',
  ],
  [
    'Маркировка',
    'На каждой упаковке указываем состав, вес, срок годности и условия хранения.',
  ],
  [
    'Документы',
    'По запросу пришлём декларации соответствия, сертификаты и результаты лабораторных исследований.',
  ],
]
export default function Production({ previewOnly, ...actions }) {
  const [check, set] = useState(0)
  useEffect(() => {
    if (location.hash === '#quality') {
      document.getElementById('quality')?.scrollIntoView({ block: 'center' })
    }
  }, [])
  const hero = <ProductionHero open={actions.open} />
  if (previewOnly) return hero
  return (
    <>
      {hero}
      <WorkshopDay />
      <section className="hands">
        <h2>
          Сделано <img src="media/hands.webp" alt="" /> <em>руками</em>
          <br />
          без <img src="media/ring.webp" alt="" /> конвейера
        </h2>
        <p>
          Каждое изделие собирают кондитеры&nbsp;— без конвейера.{' '}
          <br />
          Поэтому круассан выглядит как круассан, а рулет — как рулет.
        </p>
      </section>
      <Trifles />
      <section className="bound quality" id="quality">
        <h2>
          Что мы <em>контролируем</em>
        </h2>
        <div>
          {checks.map(([name, desc], i) => (
            <button
              key={name}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') set(i)
              }}
              onFocus={() => set(i)}
              onClick={() => set(i)}
              aria-pressed={i === check}
            >
              <em>0{i + 1}</em>
              <strong>{name}</strong>
              {i === check && <p>{desc}</p>}
            </button>
          ))}
        </div>
      </section>
      <section className="bound ingredients">
        <h2>
          Состав — <em>без секретов</em>
        </h2>
        <p>Состав и пищевая ценность на примере трайфла.</p>
        <article>
          <a href="?product=10">
            <img src="media/trifle.webp" width="1172" height="1254" loading="lazy" alt="Трайфл" />
          </a>
          <div>
            <h3>{list[10].name}</h3>
            <p>{list[10].description}</p>
            <Facts p={list[10]} />
            <Pick id={10} {...actions} />
          </div>
        </article>
        <a className="pill" href="shop.html">
          Открыть каталог →
        </a>
      </section>
      <section className="bound range">
        <h2>
          Ассортимент <em>на каждый день</em>
        </h2>
        <div>
          <a href="?type=sweet">
            <h2>Сладкое</h2>
            <p>Торты, пирожные, трайфлы, трубочки, печенье&nbsp;→</p>
            <img src="media/plate-sweet.webp" width="1036" height="987" loading="lazy" alt="" />
          </a>
          <a href="?type=savoury">
            <img src="media/plate-savory.webp" width="1086" height="1018" loading="lazy" alt="" />
            <h2>Сытное</h2>
            <p>Круассаны, чиабатты&nbsp;→</p>
          </a>
        </div>
      </section>
    </>
  )
}
