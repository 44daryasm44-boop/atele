import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { NEXT_STEPS } from './data'
import './workflow.css'

const steps = [
  [
    'Оставьте заявку на\u00a0сайте или\u00a0позвоните. Можно сразу отметить позиции из\u00a0каталога.',
    -3.2,
    3.7,
    2.4,
  ],
  [
    'Привозим образцы прямо к\u00a0вам\u00a0— от\u00a0небольшой кофейни до\u00a0сети.',
    3.5,
    -3.3,
    -2.2,
  ],
  [
    'Обычно начинаем с 8–10 позиций. Подбираем ассортимент под ваш формат и гостей.',
    -2.1,
    4,
    1.6,
  ],
  [
    'Фиксируем условия и\u00a0присылаем прайс на\u00a0выбранные позиции.',
    4.3,
    -2.5,
    -2.8,
  ],
  [
    'Выбираете позиции, количество и\u00a0дату\u00a0— мы\u00a0готовим заказ вручную.',
    -3.4,
    0.9,
    2,
  ],
  [
    'Доставляем заказы по\u00a0Нижнему\u00a0Новгороду по\u00a0согласованному графику.',
    1.7,
    0.3,
    -1.4,
  ],
]

// Measure the stationary wrapper so tilting the paper doesn't move the hit area.
function tiltPaper({ currentTarget, clientX, clientY, pointerType }) {
  if (pointerType === 'touch' || !currentTarget.hasAttribute('data-front')) return
  const rect = currentTarget.getBoundingClientRect()
  const x = ((clientX - rect.left) / rect.width) * 2 - 1
  const y = ((clientY - rect.top) / rect.height) * 2 - 1
  currentTarget.firstElementChild.style.transform =
    `perspective(1500px) rotateX(${-2.5 * y}deg) rotateY(${3 * x}deg) ` +
    `rotateZ(${0.5 * x}deg) translate3d(${3 * x}px, ${2 * y}px, 0)`
}

function resetPaper({ currentTarget }) {
  currentTarget.firstElementChild.style.transform = ''
}

export default function Workflow({ target }) {
  const panel = useRef(null)
  useLayoutEffect(() => {
    const stage = panel.current
    const intro = stage.firstElementChild
    const cards = [...stage.querySelectorAll('li')]
    const media = matchMedia(
      '(prefers-reduced-motion: reduce), (max-height: 450px)',
    )
    let frame = 0
    const clamp = (n) => Math.min(1, Math.max(0, n))
    function render() {
      frame = 0
      const { top, height } = target.getBoundingClientRect()
      const progress = media.matches
        ? 0
        : clamp(-top / Math.max(1, height - stage.offsetHeight))
      const phase = progress * (cards.length + 0.65) - 0.25
      const front = Math.min(Math.floor(phase), cards.length - 1)
      const dim = clamp(phase * 2)
      intro.style.opacity = 1 - 0.75 * dim
      intro.style.filter = dim ? 'blur(' + dim * 3 + 'px)' : ''
      intro.inert = dim > 0.5
      cards.forEach((card, i) => {
        const travel = clamp((phase - i) / 0.62)
        const remaining = (1 - travel) ** 2
        card.style.setProperty('--rise', remaining)
        card.toggleAttribute('data-front', i === front && travel === 1)
        card.style.visibility = !travel && !media.matches ? 'hidden' : 'visible'
      })
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(render)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting)
        window.addEventListener('scroll', queue, { passive: true })
      else window.removeEventListener('scroll', queue)
      queue()
    })
    observer.observe(target)
    render()
    window.addEventListener('resize', queue)
    media.addEventListener('change', queue)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      media.removeEventListener('change', queue)
      cancelAnimationFrame(frame)
    }
  }, [target])
  return createPortal(
    <div ref={panel} className="work-stage">
      <div className="work-intro wrap">
        <h2 id="steps-title">
          Как начинаем <em>работу</em>
        </h2>
      </div>
      <ol aria-labelledby="steps-title">
        {steps.map(([copy, x, y, angle], i) => (
          <li
            key={i}
            style={{ '--x': x + '%', '--y': y + '%', '--tilt': angle + 'deg' }}
            onPointerMove={tiltPaper}
            onPointerLeave={resetPaper}
            onPointerCancel={resetPaper}
          >
            <div className="work-paper">
              <em aria-hidden="true">0{i + 1}</em>
              <div>
                <h3>{i === 3 ? 'Договор' : NEXT_STEPS[i]}</h3>
                <p>{copy}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>,
    target,
  )
}
