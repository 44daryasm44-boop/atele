import { useLayoutEffect } from 'react'

// Work only with permanent copy. Dynamic controls and the text of the active
// carousel slide remain untouched when the user changes a selection.
const copy = [
  '.partners > p',
  '.intro .big',
  '.intro .note',
  '.heading-row h2',
  '.category-title',
  '.category-info',
  '.packaging > h2',
  '#terms > h2',
  '.figures',
  '.pricing .big',
  '.pricing > p',
  '.first-try h2',
  '.first-try p',
  '.work-intro h2',
  '.work-intro p',
  '#start .statement p',
  '#start .block h2',
  '#trust blockquote',
  '#trust .stat b',
  '#steps > p',
  '#steps .timeline h3',
  '#steps .timeline p',
  '#faq > div > p',
  '#try .invitation p',
  '.shop .hands h2',
  '.shop .hands p',
  '.shop .story h2',
  '.shop .quality h2',
  '.shop .ingredients > h2',
  '.shop .ingredients > p',
  '.shop .range h2',
  '.shop .range p',
  '.shop .inside-copy h2',
  '.shop .inside-copy p',
  '.shop .try h2',
  '.shop .try.bound p',
  '.shop .related h2',
].join(',')

// Keep controls, live values and text on photos intact. Reveal each group once.
const groups = [
  '.bests .products > article',
  '.bests > .note',
  '.conditions > article',
  '.accord > button',
  '#docs .files > button',
  '#trust .by',
  '#format figcaption',
  '#faq .qa-row',
  '.shop #day-heading',
  '.shop .day-copy',
  '.shop .quality button',
  '.shop .ingredients article',
  '.shop .related .grid > *',
  '.shop .offer > *',
  '.footer-intro',
].join(',')

export function observeEntrances(elements, initialDelay = 0) {
  const targets = Array.from(elements).filter((el) => !el.dataset.entrance)
  if (
    !targets.length ||
    !window.IntersectionObserver ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) return

  const delays = [0, 78, 140, 183]
  const observer = new IntersectionObserver((entries) => {
    const siblings = new Map()
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      const parent = target.parentElement
      const index = siblings.get(parent) || 0
      siblings.set(parent, index + 1)
      const delay = delays[Math.min(index, delays.length - 1)]
      target.style.setProperty('--entry-delay', initialDelay + delay + 'ms')
      target.dataset.entrance = 'shown'
    }
    initialDelay = 0
  })
  for (const target of targets) {
    target.dataset.entrance = 'waiting'
    observer.observe(target)
  }
  return () => {
    observer.disconnect()
    for (const target of targets) {
      if (target.dataset.entrance === 'waiting') delete target.dataset.entrance
    }
  }
}

function revealCopy(element, restore) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  const nodes = [],
    parts = []
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (node.data.trim() && !node.parentElement.closest('.figures .note'))
      nodes.push(node)
  }
  for (const node of nodes) {
    // One wrapper per original text node preserves the gaps in the flex rows.
    const wrap = document.createElement('span')
    for (const word of node.data.split(/(\s+)/u)) {
      if (!word.trim()) {
        wrap.append(word)
        continue
      }
      const part = document.createElement('span')
      part.textContent = word
      wrap.append(part)
      parts.push(part)
    }
    node.replaceWith(wrap)
    restore.push(() => wrap.replaceWith(node))
  }
  const colors = []
  return (progress) => {
    parts.forEach((part, index) => {
      const value = Math.max(
        0,
        Math.min(1, (progress * (parts.length + 1) - index) / 2),
      )
      const percent = Math.round(value * value * (3 - 2 * value) * 100)
      if (colors[index] === percent) return
      colors[index] = percent
      part.style.color =
        percent === 100
          ? ''
          : `color-mix(in srgb,currentColor ${percent}%,#c9c7c5)`
    })
  }
}

function revealPlates(section, restore) {
  const plates = [...section.querySelectorAll('.category img, a img')]
  const home = section.matches('.categories')
  const narrow = matchMedia('(max-width: 700px)')
  restore.push(() =>
    plates.forEach((img) => {
      img.style.removeProperty('translate')
      img.style.removeProperty('scale')
      img.style.removeProperty('opacity')
    }),
  )
  return (progress) => {
    // Let the plates become visible before the fastest part of the diagonal.
    const distance = 1 - progress * progress * (3 - 2 * progress)
    const horizontal = narrow.matches ? 10 : 19
    // The mobile home layout places the first image on the right.
    const left = home && narrow.matches ? 1 : 0
    plates.forEach((img, i) => {
      const shift = i === left ? -distance : distance
      img.style.translate = `${shift * horizontal}% ${-shift * 18}%`
      img.style.scale = 1 - distance * 0.1
      img.style.opacity = Math.min(1, progress * 3)
    })
  }
}

export default function useScrollDetails() {
  useLayoutEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const restore = []
    const effects = []
    const stopEntrances = observeEntrances(document.querySelectorAll(groups))
    if (stopEntrances) restore.push(stopEntrances)
    for (const node of document.querySelectorAll(copy)) {
      effects.push({ node, apply: revealCopy(node, restore) })
    }
    for (const node of document.querySelectorAll(
      '.categories, .shop .range > div',
    )) {
      effects.push({ node, apply: revealPlates(node, restore), plates: true })
    }
    if (!effects.length) return () => restore.forEach((cleanup) => cleanup())
    let frame = 0
    function update() {
      frame = 0
      const h = innerHeight
      // On tall screens the final lines can never reach the viewport centre.
      const remaining = document.documentElement.scrollHeight - scrollY - h
      const endProgress = 1 - Math.max(0, remaining - 1) / (h * 0.28)
      const positions = effects.map(({ node, plates }) => {
        if (motion.matches) return 1
        const rect = node.getBoundingClientRect()
        // Finish short lines by mid-screen, before pinned panels stop moving.
        const distance = plates
          ? Math.min(h * 0.68, h * 0.43 + rect.height * 0.37)
          : Math.min(h * 0.6, h * 0.28 + rect.height * 0.5)
        const progress = (h * 0.88 - rect.top) / distance
        return Math.max(0, endProgress, Math.min(1, progress))
      })
      effects.forEach((effect, i) => {
        if (positions[i] !== effect.previous) effect.apply(positions[i])
        effect.previous = positions[i]
      })
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    function resizeViewport() {
      // The starting corners can change while scroll progress is still zero.
      for (const effect of effects) {
        if (effect.plates) effect.previous = undefined
      }
      queue()
    }
    const resize = new ResizeObserver(queue)
    resize.observe(document.body)
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', resizeViewport)
    motion.addEventListener('change', queue)
    update()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', resizeViewport)
      motion.removeEventListener('change', queue)
      restore.forEach((cleanup) => cleanup())
    }
  }, [])
}
