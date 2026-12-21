import { useLayoutEffect, useRef, useState } from 'react'
import { TASTING_SAMPLES } from './data'
import list from './products.json'
import Inside from './Inside'
import { observeEntrances } from './useScrollDetails'

export function Pick({ id, ids, toggle, detail }) {
  const yes = ids.includes(id)
  return (
    <button
      aria-pressed={yes}
      className={'pill ' + (detail || yes ? '' : 'outline')}
      onClick={() => toggle(id)}
    >
      {yes ? '✓ В наборе' : detail ? 'Добавить на дегустацию' : '+ Попробовать'}
    </button>
  )
}
function Badge({ p }) {
  return (
    <span
      className={
        'badge ' +
        (p.partner === 'Додо'
          ? 'orange'
          : p.partner === 'Coffee Like'
            ? 'green'
            : '')
      }
    >
      ★ {p.partner}
    </span>
  )
}
function Card({ p, wide, ...actions }) {
  return (
    <article className={wide ? 'tile wide' : 'tile'}>
      <a href={'?product=' + p.id}>
        <div className="photo">
          <img
            alt=""
            loading="lazy"
            decoding="async"
            src={p.image}
            srcSet={
              p.preview && `${p.preview} 640w, ${p.image} ${p.imageWidth}w`
            }
            sizes={
              wide
                ? '(max-width: 680px) 48vw, (max-width: 1050px) 30vw, min(44vw, 816px)'
                : '(max-width: 680px) 48vw, min(30vw, 540px)'
            }
            style={wide && p.widePosition ? { objectPosition: p.widePosition } : undefined}
          />
          <Badge p={p} />
        </div>
        <h3 title={p.name}>{p.name}</h3>
      </a>
      <p title={p.description}>{p.description}</p>
      <small>
        Вес: {p.weight}　{p.storage ? 'Хранение: ' + p.storage : 'Хранение по запросу'}
      </small>
      <Pick id={p.id} {...actions} />
    </article>
  )
}
function Recommendations() {
  const drag = useRef(null)

  function startDrag(e) {
    drag.current = null
    // Touch and trackpad gestures use the browser's native scrolling.
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false }
  }

  function moveDrag(e) {
    const start = drag.current
    if (!start || e.pointerType !== 'mouse' || !(e.buttons & 1)) return
    const dx = e.clientX - start.x
    if (!start.moved) {
      if (Math.abs(dx) < 6) return
      start.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    e.currentTarget.scrollLeft = start.left - dx
  }

  function clearDrag() {
    drag.current = null
  }

  return (
    <div
      className="ribbon"
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerCancel={clearDrag}
      onPointerLeave={clearDrag}
      onClickCapture={(e) => {
        if (e.detail && drag.current?.moved) e.preventDefault()
        clearDrag()
      }}
    >
      {[0, 25, 10, 26, 8, 5, 9, 13, 12, 17, 27, 6, 7].map((i) => (
        <a draggable={false} href={'?product=' + i} key={i}>
          <img draggable={false} loading="lazy" alt="" src={list[i].preview || list[i].image} />
          {list[i].name}
        </a>
      ))}
    </div>
  )
}
function Try({ open, recommend }) {
  return (
    <section className={'try ' + (recommend ? '' : 'bound')}>
      <h2>
        {recommend ? 'Не знаете, ' : 'Сначала '}
        <em>{recommend ? 'что выбрать?' : 'попробуйте'}</em>
      </h2>
      {recommend && <Recommendations />}
      {recommend ? (
        <div className="offer">
          <div>
            <button className="pill" onClick={() => open('tasting')}>
              Заказать бесплатную дегустацию →
            </button>
            <small>Ответим в течение рабочего дня</small>
          </div>
          <span>{TASTING_SAMPLES}</span>
          <span>Подберём матрицу под ваш формат и гостей</span>
          <span>Пришлём прайс после дегустации</span>
        </div>
      ) : (
        <div>
          <p>Привезём бесплатные образцы для вашей витрины.</p>
          <button className="pill" onClick={() => open('tasting')}>
            Заказать дегустацию →
          </button>
        </div>
      )}
    </section>
  )
}
const groups = {
  Торты: [0, 2, 7, 12, 20],
  Пирожные: [1, 4, 8, 19, 21, 29],
  Чизкейки: [15, 16, 17, 18, 28],
  Трайфлы: [10, 13, 14],
  Трубочки: [5],
  Печенье: [11, 22],
  Круассаны: [3, 6, 9, 23, 24, 25],
  Чиабатты: [26, 27],
}
const sweet = [
  0, 1, 2, 3, 4, 5, 7, 9, 8, 10, 11, 14, 12, 13, 15, 28, 16, 19, 17, 18, 20, 21, 29,
  22, 23,
]
const savoury = [24, 25, 26, 27, 6]
export function Catalog({ type, ...actions }) {
  const [selectedTab, setSelectedTab] = useState(
    { sweet: 'Сладкое', savoury: 'Сытное' }[type] || 'Все',
  )
  const [tags, setTags] = useState([])
  // An automatic category hint must not replace the user's own choice.
  let tab = selectedTab
  if (selectedTab === 'Все' && tags.length) {
    const options = tags.flatMap((tag) => groups[tag])
    if (!options.some((id) => savoury.includes(id))) tab = 'Сладкое'
    else if (!options.some((id) => sweet.includes(id))) tab = 'Сытное'
  }
  function filterBy(tag) {
    setTags((prev) =>
      prev.includes(tag)
        ? prev.filter((value) => value !== tag)
        : [...prev, tag],
    )
  }
  const [expanded, expand] = useState(false)
  const grid = useRef(null)
  const firstRender = useRef(true)
  useLayoutEffect(() => {
    const stop = observeEntrances(grid.current.children, firstRender.current ? 183 : 0)
    firstRender.current = false
    return stop
  }, [tab, tags, expanded])
  const all = tab === 'Все'
  const base = all ? list.map((p) => p.id) : tab === 'Сладкое' ? sweet : savoury
  const ids = base.filter(
    (id) => !tags.length || tags.some((tag) => groups[tag].includes(id)),
  )
  const preview = all && !tags.length && !expanded
  const shown = preview ? ids.slice(0, 12) : ids
  const rows = [...shown]
  rows.splice(Math.min(9, rows.length), 0, null)
  const wide = new Set()
  for (let start = 0, row = 0; start < rows.length; row++) {
    const left = rows.length - start
    const pair =
      left === 2 || left === 4 || (left > 4 && row % 2 === 1 && row < 10)
    if (pair) {
      wide.add(start)
      wide.add(start + 1)
    }
    start += pair ? 2 : 3
  }
  function select(t) {
    setSelectedTab(t)
    setTags([])
    expand(false)
  }
  return (
    <>
      <section className="bound catalogPage">
        <div className="crumb">
          <a href="index.html">Главная</a>　→　Каталог
        </div>
        <h1>
          Наш <em>ассортимент</em>
        </h1>
        <p>
          30 позиций сладкого и сытного. Отметьте, что хотите попробовать, —
          привезём на бесплатную дегустацию
        </p>
        <div className="scope">
          {['Все', 'Сладкое', 'Сытное'].map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => select(t)}>
              {t}
              {t === 'Все' ? '  30' : ''}
            </button>
          ))}
        </div>
        <div className="filters">
          {Object.keys(groups)
            .filter((t) => groups[t].some((i) => base.includes(i)))
            .map((t) => (
              <button
                key={t}
                aria-pressed={tags.includes(t)}
                onClick={() => filterBy(t)}
              >
                {t}
              </button>
            ))}
        </div>
        <div className="result" aria-live="polite">
          Показано {shown.length} из {list.length}
          {tags.length > 0 && (
            <button onClick={() => select('Все')}>Сбросить всё ×</button>
          )}
        </div>
        <div className="grid" ref={grid}>
          {rows.map((id, i) =>
            id === null ? (
              <aside key="request" className={wide.has(i) ? 'wide' : ''}>
                <small>Под ваш запрос</small>
                <h2>
                  Нет нужной <em>позиции?</em>
                </h2>
                <p>Разработаем продукт для вашего заведения или сети</p>
                <button className="pill" onClick={() => actions.open('custom')}>
                  Обсудить позицию →
                </button>
              </aside>
            ) : (
              <Card key={id} wide={wide.has(i)} p={list[id]} {...actions} />
            ),
          )}
        </div>
        {preview && (
          <button className="pill outline more" onClick={() => expand(true)}>
            Показать ещё 18 позиций
          </button>
        )}
      </section>
      <Try recommend {...actions} />
    </>
  )
}
function AllergenInfo({ p, inline = false }) {
  return (
    <>
      {p.allergens && (
        <p>
          Аллергены
          {inline ? ' — ' + p.allergens.toLowerCase() + '.' : <span>{p.allergens}</span>}
        </p>
      )}
      {p.ingredientNote && <p className="ingredient-note">{p.ingredientNote}</p>}
      {p.traces && <p className="ingredient-note">{p.traces}</p>}
    </>
  )
}
export function Facts({ p }) {
  return (
    <div className="facts">
      {[
        ['Вес', p.weight],
        ['Формат', p.format],
        [
          'Срок хранения',
          [p.storage, p.temperature].filter(Boolean).join(', ') || 'По запросу',
        ],
      ]
        .filter((x) => x[1])
        .map(([a, b]) => (
          <p key={a}>
            {a}
            <span>{b}</span>
          </p>
        ))}
      <AllergenInfo p={p} />
      {p.nutrition && (
        <>
          <small>{p.nutrition[0]}</small>
          <div className="nutri">
            {['ккал', 'белки', 'жиры', 'углеводы'].map((s, i) => (
              <div key={s}>
                <b>{p.nutrition[i + 1]}{i > 0 && ' г'}</b>
                {s}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
const layers = [
  [
    'Миндальные лепестки',
    'Меренга',
    'Сливочно-творожный крем',
    'Малиновый конфитюр',
  ],
  [
    'Мусс из белого шоколада',
    'Мусс из молочного шоколада',
    'Мусс из горького шоколада',
    'Брауни',
  ],
  [
    'Чиабатта',
    'Томаты',
    'Свежие и маринованные огурцы',
    'Куриное филе',
    'Листья салата',
    'Чиабатта с соусом',
  ],
]
function ProductPrice({ buttons }) {
  const help = useRef(null)
  const tooltip = useRef(null)
  const [open, setOpen] = useState(false)
  const [above, setAbove] = useState(false)

  useLayoutEffect(() => {
    if (!open) return
    const header = document.querySelector('.shop .bar')
    const position = () => {
      const { top, bottom } = help.current.getBoundingClientRect()
      const buttonsTop = buttons.current.getBoundingClientRect().top
      const limit = buttonsTop > bottom
        ? Math.min(buttonsTop, window.innerHeight)
        : window.innerHeight
      const space = tooltip.current.offsetHeight + 6
      setAbove(bottom + space > limit && top - (header?.offsetHeight || 0) >= space)
    }
    const escape = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const outside = (event) => {
      if (!help.current.contains(event.target)) setOpen(false)
    }
    position()
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position)
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position)
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', outside)
    }
  }, [open, buttons])

  return (
    <div className="product-price">
      Цена — после дегустации
      <span
        ref={help}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'touch') setOpen(true)
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== 'touch') setOpen(false)
        }}
      >
        <button
          type="button"
          aria-describedby="price-explanation"
          aria-expanded={open}
          onFocus={(event) => {
            if (event.currentTarget.matches(':focus-visible')) setOpen(true)
          }}
          onBlur={() => setOpen(false)}
          onClick={() => setOpen(!open)}
        >
          Почему?
        </button>
        <span
          ref={tooltip}
          id="price-explanation"
          role="tooltip"
          hidden={!open}
          className={above ? 'above' : undefined}
        >
          <span>
            Цена зависит от состава вашей матрицы и объёма. Сначала мы бесплатно
            привозим образцы, а прайс присылаем после дегустации
          </span>
        </span>
      </span>
    </div>
  )
}

export function Product({ product: p, ...actions }) {
  const buttons = useRef(null)
  const [tab, set] = useState(0),
    [index, show] = useState(0)
  const images = p.photos || [p.image]
  const tabs = (
    <div className="tabs">
      <div>
        {['Характеристики', 'Состав', 'Хранение', 'Документы'].map((t, i) => (
          <button key={t} aria-pressed={tab === i} onClick={() => set(i)}>
            {t}
          </button>
        ))}
      </div>
      {
        [
          <Facts p={p} />,
          <div className="tab-copy">
            {p.ingredientsType === 'summary' && <strong>Краткий состав</strong>}
            {p.shortIngredients ? (
              <>
                <strong>Краткий состав</strong>
                {p.shortIngredients.map(([label, text]) => (
                  <p key={label}>
                    {label && <b>{label} </b>}
                    {text}
                  </p>
                ))}
              </>
            ) : (
              <p>{p.ingredients || p.description}</p>
            )}
            {p.topping && <p>{p.topping} в оформлении рулета.</p>}
            <AllergenInfo p={p} inline />
            {(!p.ingredients || !p.allergens) && (
              <button onClick={() => actions.open('question')}>
                {p.ingredients ? 'Уточнить аллергены' : 'Уточнить состав и аллергены'} →
              </button>
            )}
          </div>,
          <div className="tab-copy">
            {p.storage && (
              <p>
                Срок хранения — {p.storage}
                {p.temperature && ' при ' + p.temperature}.
              </p>
            )}
            {(!p.storage || !p.temperature) && (
              <button onClick={() => actions.open('question')}>
                Уточнить условия хранения →
              </button>
            )}
            {p.serving && <p>{p.serving}</p>}
          </div>,
          <div className="tab-copy">
            {p.producer && <p>Производитель — {p.producer}</p>}
            {p.brand && <p>Бренд — «{p.brand}»</p>}
            <p>
              Декларации соответствия и сертификаты на продукцию предоставляем
              по запросу.
            </p>
            <button onClick={() => actions.open('documents')}>
              Запросить документы →
            </button>
          </div>,
        ][tab]
      }
    </div>
  )
  return (
    <>
      <section className="bound">
        <div className="crumb">
          <a href="index.html">Главная</a>　→　<a href="shop.html">Каталог</a>
          　→　{p.name}
        </div>
        <div className="detail">
          <div className={p.containPhotos ? 'gallery fit-photos' : 'gallery'}>
            <img src={images[index]} alt={p.name} />
            {images.length > 1 &&
              images.map((url, i) => (
                <button
                  key={i}
                  aria-pressed={index === i}
                  onClick={() => show(i)}
                  aria-label={'Фото ' + (i + 1)}
                >
                  <img alt="" src={url === p.image ? p.preview || url : url} />
                </button>
              ))}
          </div>
          <div className="summary">
            <Badge p={p} />
            {p.assortment} / {p.category}
            <h1>{p.name}</h1>
          </div>
          <p>{p.intro || p.description}</p>
          {tabs}
          <div className="actions">
            <ProductPrice buttons={buttons} />
            <div ref={buttons} className="product-buttons">
              <Pick detail id={p.id} {...actions} />
              <button
                className="pill outline"
                onClick={() => actions.open('question')}
              >
                Спросить об этой позиции
              </button>
            </div>
          </div>
        </div>
      </section>
      {p.gallery != null && <Inside product={p} layers={layers[p.gallery]} />}
      <section className="bound related">
        <h2>
          Соберите <em>набор для дегустации</em>
        </h2>
        <a href="shop.html">Весь каталог →</a>
        <div className="grid">
          {[10, 9, 0, 5, 8, 25, 26, 6, 24]
            .filter((i) => i !== p.id && list[i].assortment === p.assortment)
            .slice(0, 4)
            .map((i) => (
              <Card p={list[i]} key={i} {...actions} />
            ))}
        </div>
      </section>
      <Try {...actions} />
    </>
  )
}
