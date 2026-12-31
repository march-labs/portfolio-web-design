import { createPaint } from './paint'
const canvas = document.querySelector('canvas')!
const hero = document.querySelector<HTMLElement>('.hero')
const intro = document.querySelector<HTMLElement>('.intro')
const shelf = document.querySelector<HTMLElement>('.catalogue')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const palette = ['#ff4a17', '#ff7a1a', '#ffb45a', '#ffd9c2', '#e0205a']
let paint: ReturnType<typeof createPaint> = null
function init() {
  if (reduced.matches) return false
  try {
    paint ??= createPaint(canvas, palette)
  } catch {
    return false
  }
  return !!paint
}
let frame = 0,
  p = 0,
  last = 0,
  velocity = 0,
  scale = 1,
  frames = 0,
  elapsed = 0
let x = 0,
  y = 0,
  mx = 0,
  my = 0
let selected: HTMLAnchorElement | null = null
const clamp = (n: number) => Math.min(1, Math.max(0, n))
function request() {
  if (!frame && !document.hidden && paint && hero && !selected) frame = requestAnimationFrame(draw)
}
function draw(now: number) {
  frame = 0
  if (!hero || !intro || !shelf || !paint || selected) return
  const height = hero.offsetHeight
  const target = clamp(scrollY / height)
  const dt = last ? now - last : 16
  last = now
  if (++frames >= 20) {
    if (elapsed / 19 > 20 && scale > 0.55) {
      scale *= 0.8
      paint.resize(scale)
    }
    frames = elapsed = 0
  } else elapsed += dt
  const ease = 1 - Math.exp(-dt / 65)
  velocity += (clamp(Math.abs(target - p) * 5) - velocity) * ease
  p = Math.abs(target - p) < 0.002 ? target : p + (target - p) * ease
  mx += (x - mx) * ease
  my += (y - my) * ease
  const done = p === 1
  canvas.hidden = done
  intro.hidden = p >= 0.3
  intro.style.opacity = String(clamp((0.3 - p) / 0.18))
  intro.style.transform = 'translateY(' + -150 * p + 'vh)'
  shelf.style.transform = scrollY < height ? 'translateY(' + (scrollY - height) + 'px)' : ''
  document.body.classList.toggle('open', done)
  if (done) {
    last = 0
    return
  }
  paint.draw({ p, t: now / 1000, v: velocity, m: [mx, my] })
  request()
}
function setup() {
  if (!hero || !init()) return
  document.body.classList.add('painting')
  if (location.hash === '#libros' && scrollY <= hero.offsetHeight)
    shelf!.parentElement!.scrollIntoView()
  p = clamp(scrollY / hero.offsetHeight)
  draw(performance.now())
}
function fallback() {
  cancelAnimationFrame(frame)
  frame = 0
  paint?.dispose()
  paint = null
  canvas.hidden = true
  document.body.classList.remove('painting', 'open')
  if (intro && shelf) {
    intro.hidden = false
    intro.style.opacity = ''
    intro.style.transform = shelf.style.transform = ''
  }
}
canvas.addEventListener('webglcontextlost', fallback)
reduced.onchange = () => (reduced.matches ? fallback() : setup())
addEventListener('pointermove', (e) => {
  x = e.clientX / innerHeight
  y = e.clientY / innerHeight
})
addEventListener(
  'touchmove',
  (e) => {
    x = e.touches[0].clientX / innerHeight
    y = e.touches[0].clientY / innerHeight
  },
  { passive: true },
)
addEventListener('resize', () => {
  paint?.resize(scale)
  request()
})
addEventListener('scroll', request, { passive: true })
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(frame)
    frame = last = 0
  } else request()
})
setup()

const prefetched = new Set<string>()
document.querySelectorAll<HTMLAnchorElement>('a[data-tone]').forEach((link) => {
  function prefetch() {
    const slug = link.dataset.slug!
    if (prefetched.has(slug)) return
    prefetched.add(slug)
    const hint = document.createElement('link')
    hint.rel = 'prefetch'
    hint.href = link.href
    document.head.append(hint)
  }
  for (const event of ['pointerenter', 'pointerdown', 'touchstart'])
    link.addEventListener(event, prefetch, { passive: true })
})

let timer = 0
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[data-tone]')
  if (
    !link ||
    e.defaultPrevented ||
    e.button ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey ||
    link.target ||
    selected ||
    !init()
  )
    return
  const rect = link.querySelector('img')!.getBoundingClientRect()
  const cx = rect.x + rect.width / 2,
    cy = rect.y + rect.height / 2
  const radius =
    Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) / innerHeight + 0.08
  const start = performance.now()
  e.preventDefault()
  selected = link
  const navigate = () => {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    location.assign(link.href)
  }
  timer = window.setTimeout(navigate, 620)
  cancelAnimationFrame(frame)
  link.getAnimations().forEach((animation) => animation.finish())
  link.classList.add('chosen')
  canvas.hidden = false
  document.body.classList.add('dropping')
  function drop(now: number) {
    const t = clamp((now - start) / 650)
    const grow = 1 - Math.pow(1 - t, 4)
    paint?.draw({
      t: 0,
      p: 1,
      d: [cx / innerHeight, cy / innerHeight, radius * grow, Math.min(1, (t / 0.75) ** 2)],
      dc: link!.dataset.tone,
    })
    if (t >= 0.75) navigate()
    else frame = requestAnimationFrame(drop)
  }
  frame = requestAnimationFrame(drop)
})
addEventListener('pageshow', (e) => {
  if (!e.persisted) return
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  frame = 0
  selected?.classList.remove('chosen')
  selected = null
  document.body.classList.remove('dropping')
  canvas.hidden = true
  request()
})
addEventListener('pageswap', (e) => {
  if (!e.viewTransition) return
  e.viewTransition.ready.catch((error) => {
    if (error.name !== 'AbortError') throw error
  })
  if (!selected) return e.viewTransition.skipTransition()
  const img = selected.querySelector('img')!
  img.style.viewTransitionName = 'book-' + selected.dataset.slug
  e.viewTransition.finished.finally(() => img.style.removeProperty('view-transition-name'))
})

if (hero)
  new IntersectionObserver(
    ([entry]) => {
      if (!document.body.classList.contains('painting'))
        document.body.classList.toggle('open', !entry.isIntersecting)
    },
    { rootMargin: '-1px 0px 0px' },
  ).observe(hero)

// Keyboard focus must reveal the same controls as scrolling past the paint.
shelf?.addEventListener('focusin', () => {
  if (hero && paint && scrollY < hero.offsetHeight) shelf.parentElement!.scrollIntoView()
})
