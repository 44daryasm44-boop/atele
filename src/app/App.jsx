import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Footer from './Footer'
import RequestForm from './components/RequestForm'
import products from './products.json'
import { Catalog, Product } from './Shop'
import Production from './Production'
import Workflow from './Workflow'
import Packaging from './Packaging'
import useScrollDetails from './useScrollDetails'

const workflow = document.querySelector('#work')

const homeIds = {
  roll: 8,
  chicken: 27,
  salmon: 25,
  honey: 0,
  cone: 5,
  chocolate: 10,
}
const cooperationIds = [9, 13, 17, 10, 8, 0, 21, 6, 28, 5, 3]
const shop = document.body.classList.contains('shop')
const params = new URLSearchParams(location.search)
const item = products.find((p) => String(p.id) === params.get('product'))
const heroPreview = document.body.hasAttribute('data-hero-preview')
const production = params.has('production') || heroPreview
const key = 'atele.selection.v2'
function read() {
  try {
    const saved = localStorage.getItem(key)
    // Keep an old cookie selection, without silently adding either new cheesecake.
    const ids = saved === null
      ? JSON.parse(localStorage.getItem('atele.selection') || '[]')
          .filter((id) => id !== 15)
          .map((id) => (id === 28 ? 11 : id))
      : JSON.parse(saved)
    return [...new Set(ids.filter((i) => Number.isInteger(i) && products[i]))]
  } catch {
    return []
  }
}
// Bridge the original animated landing pages to the React selection and form.
function useLanding(ids, toggle, open) {
  useEffect(() => {
    if (shop) return
    // Only the moving mobile strip needs a second set of logos.
    const loop = matchMedia('(max-width: 680px) and (prefers-reduced-motion: no-preference)')
    const rows = document.querySelectorAll('.logos')
    const copies = []
    function stopLoop() {
      for (const copy of copies) copy.remove()
      copies.length = 0
      for (const row of rows) row.classList.remove('loop')
    }
    function syncLogos() {
      if (!loop.matches) return stopLoop()
      for (const row of rows) {
        row.classList.add('loop')
        for (const logo of [...row.children]) {
          const copy = logo.cloneNode(true)
          copy.setAttribute('aria-hidden', 'true')
          row.append(copy)
          copies.push(copy)
        }
      }
    }
    syncLogos()
    loop.addEventListener('change', syncLogos)
    return () => {
      loop.removeEventListener('change', syncLogos)
      stopLoop()
    }
  }, [])
  useEffect(() => {
    if (shop) return
    const getId = (b) =>
      b.hasAttribute('data-add')
        ? cooperationIds[b.dataset.add]
        : homeIds[b.dataset.pick]
    const picks = '[data-pick],[data-add]'
    if (window.atelier) {
      window.atelier.isSelected = (id) => ids.includes(homeIds[id])
      window.atelier.toggle = (id) => toggle(homeIds[id])
      window.atelier.syncFeatured?.()
    }
    document
      .querySelectorAll('[data-count],.count')
      .forEach((t) => (t.textContent = ids.length))
    document.querySelectorAll(picks).forEach((b) => {
      const id = getId(b)
      const selected = ids.includes(id)
      b.setAttribute('aria-pressed', selected)
      if (!b.classList.contains('treat'))
        b.textContent = selected ? '✓ В наборе' : '+ Попробовать'
      if (b.closest('.bests') || b.classList.contains('treat'))
        b.setAttribute('aria-label', (selected ? 'Убрать из набора' : 'Попробовать') + ' — ' + products[id].name)
      const article = b.closest('article')
      article?.querySelectorAll('h3,.plate,.product-img').forEach((t) => {
        if (!t.closest('a')) {
          const link = document.createElement('a')
          link.href = 'shop.html?product=' + id
          link.style.cssText =
            'display:contents;color:inherit;text-decoration:none'
          t.before(link)
          link.append(t)
        }
      })
    })
    function click(e) {
      const b = e.target.closest('button,a')
      if (!b || b.closest('#root, #site-header, #site-footer')) return
      if (b.matches(picks)) toggle(getId(b))
      else if (b.matches('[data-tasting],[data-open="tasting"]'))
        open('tasting')
      else if (b.matches('[data-contact]'))
        open('chain')
      else if (b.matches('[data-catalog],[data-open="catalog"]'))
        location.href = 'shop.html?type=' + (b.dataset.catalog || 'all')
      else return
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    document.addEventListener('click', click, true)
    return () => document.removeEventListener('click', click, true)
  }, [ids])
}
// Let page controls take priority where the floating tasting button would sit.
function useTastingPosition(hasItems) {
  const trigger = useRef(null)
  useEffect(() => {
    if (!hasItems) return
    const button = trigger.current
    const phone = matchMedia('(max-width: 599px)')
    let observer
    function sync() {
      observer?.disconnect()
      if (!phone.matches) {
        button.removeAttribute('data-obstructed')
        return
      }
      const { top, right, bottom, left } = button.getBoundingClientRect()
      const margin = [8 - top, right + 8 - innerWidth, bottom + 8 - innerHeight, 8 - left]
      const overlaps = new Set()
      observer = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) overlaps.add(target)
          else overlaps.delete(target)
        }
        button.toggleAttribute('data-obstructed', overlaps.size > 0)
      }, { rootMargin: margin.map(value => value + 'px').join(' ') })
      const targets = document.querySelectorAll(
        'main button:not(.day-side, .treat), main input, .partners > *, .day-copy, ' +
        'main h2, .intro .statement > p, .tile :is(h3, p, small), .inside-label, ' +
        '#day-heading, .atelier-scene, .footer-action, .footer-columns a, .footer-columns button'
      )
      for (const target of targets) observer.observe(target)
    }
    // Filtering and expanding the catalog replaces its product buttons.
    const catalog = document.querySelector('.catalogPage')
    const changes = new MutationObserver(sync)
    if (catalog) changes.observe(catalog, { subtree: true, childList: true })
    window.addEventListener('resize', sync)
    sync()
    return () => {
      observer?.disconnect()
      changes.disconnect()
      window.removeEventListener('resize', sync)
      button.removeAttribute('data-obstructed')
    }
  }, [hasItems])
  return trigger
}
function Header({ count, open }) {
  const [menu, setMenu] = useState(false)
  const tasting = useTastingPosition(count > 0)
  const burger = useRef(null)
  const links = useRef(null)
  const [compact, setCompact] = useState(() => window.scrollY > 64)
  useEffect(() => {
    const sync = () => setCompact(window.scrollY > 64)
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    return () => window.removeEventListener('scroll', sync)
  }, [])
  useEffect(() => {
    if (!menu) return
    const close = () => setMenu(false)
    const outside = (event) => {
      if (!links.current.contains(event.target) && !burger.current.contains(event.target))
        close()
    }
    const escape = (event) => {
      if (event.key === 'Escape') {
        close()
        burger.current.focus()
      }
    }
    const desktop = window.matchMedia('(min-width: 951px)')
    desktop.addEventListener('change', close)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    if (burger.current.matches(':focus-visible'))
      links.current.querySelector('a').focus()
    return () => {
      desktop.removeEventListener('change', close)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [menu])
  return (
    <header className={compact ? 'bar compact' : 'bar'}>
      <div className="bound">
        <a className="brand" href={workflow ? '#top' : 'index.html'}>
          Кондитерское ателье
        </a>
        <nav
          id="site-nav"
          ref={links}
          aria-label="Основное меню"
          className={menu ? 'expanded' : ''}
          onClick={() => setMenu(false)}
        >
          <a href="shop.html">Каталог</a>
          <a href="shop.html?production">Производство</a>
          <a href="cooperation.html">Сотрудничество</a>
          <a className="mobile-only" href="cooperation.html#faq">Частые вопросы</a>
          <a className="mobile-only" href="tel:+79038475336">+7 (903) 847-53-36</a>
        </nav>
        <div className="head-right">
          <a className="phone" href="tel:+79038475336">
            +7 (903) 847-53-36
          </a>
          <button
            ref={tasting}
            className="black"
            data-empty={count === 0 || undefined}
            aria-haspopup="dialog"
            onClick={() => open('tasting')}
          >
            Дегустация ({count})
          </button>
          <button
            ref={burger}
            className="burger"
            aria-controls="site-nav"
            aria-expanded={menu}
            aria-label={menu ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setMenu(!menu)}
          >
            <i />
            <i />
          </button>
        </div>
      </div>
    </header>
  )
}
export default function App() {
  const [ids, set] = useState(read),
    [goal, open] = useState(null)
  useScrollDetails()
  useEffect(() => {
    const restore = () => set(read())
    window.addEventListener('pageshow', restore)
    return () => window.removeEventListener('pageshow', restore)
  }, [])
  const toggle = (id) =>
    set((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    )
  useLanding(ids, toggle, open)
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(ids))
    } catch {}
  }, [ids])
  useEffect(() => {
    if (shop)
      document.title =
        (item?.name || (production ? 'Производство' : 'Каталог')) +
        ' · Кондитерское ателье'
  }, [])
  const actions = { ids, toggle, open }
  return (
    <>
      {createPortal(
        <Header count={ids.length} open={open} />,
        document.getElementById('site-header'),
      )}
      {workflow && (
        <>
          <Workflow target={workflow} />
          <Packaging />
        </>
      )}
      {shop && (
        <main>
          {production ? (
            <Production {...actions} previewOnly={heroPreview} />
          ) : item ? (
            <Product product={item} {...actions} />
          ) : (
            <Catalog type={params.get('type')} {...actions} />
          )}
        </main>
      )}
      {createPortal(<Footer open={open} />, document.getElementById('site-footer'))}
      {goal && (
        <RequestForm
          initialGoal={goal}
          subject={
            item && ['question', 'documents'].includes(goal) ? item.name : ''
          }
          products={ids.map((i) => products[i])}
          onRemove={toggle}
          onClose={() => open(null)}
          onSent={() => set([])}
        />
      )}
    </>
  )
}
