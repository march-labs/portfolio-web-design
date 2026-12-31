import { books } from '../data/books'
import { filterBooks, parseQuery, toParams } from '../lib/catalog'
const grid = document.querySelector<HTMLElement>('.grid')!
const links = new Map(Array.from(grid.querySelectorAll('a'), (a) => [a.dataset.slug!, a]))
const query = parseQuery(new URLSearchParams(location.search))
const field = document.querySelector<HTMLInputElement>('[type=search]')!
const binding = document.querySelector('select')!
const genres = document.querySelectorAll<HTMLButtonElement>('[data-genre]')
const color = document.querySelector<HTMLButtonElement>('#color')!
const empty = document.querySelector<HTMLElement>('#none')!
function render(update = true) {
  const result = filterBooks(books, query)
  field.value = query.q
  binding.value = query.binding
  genres.forEach((btn) =>
    btn.setAttribute('aria-pressed', String(btn.dataset.genre === query.genre)),
  )
  color.setAttribute('aria-pressed', String(!!query.sort))
  document.querySelector('h2')!.textContent =
    result.length + (result.length === 1 ? ' libro' : ' libros')
  empty.hidden = !!result.length
  const before = new Map<HTMLAnchorElement, DOMRect>()
  for (const link of links.values()) {
    if (update && !link.hidden) before.set(link, link.getBoundingClientRect())
  }
  // Batch layout reads before changing the grid, including interrupted animations.
  for (const link of links.values()) {
    link.getAnimations().forEach((a) => a.cancel())
    link.hidden = true
  }
  const visible = result.map((b) => links.get(b.slug)!)
  visible.forEach((link) => {
    link.hidden = false
    grid.append(link)
  })
  if (!update) return
  const url = new URL(location.href)
  url.search = toParams(query).toString()
  history.replaceState(history.state, '', url)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  visible.forEach((link, i) => {
    const old = before.get(link),
      next = link.getBoundingClientRect()
    link.animate(
      [
        old
          ? {
              transform:
                'translate(' + (old.left - next.left) + 'px,' + (old.top - next.top) + 'px)',
            }
          : { opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      {
        duration: 500,
        delay: Math.min(200, i * 12),
        fill: 'backwards',
        easing: 'cubic-bezier(.77,0,.175,1)',
      },
    )
  })
}
field.oninput = () => {
  query.q = field.value
  render()
}
binding.onchange = () => {
  query.binding = binding.value
  render()
}
genres.forEach(
  (btn) =>
    (btn.onclick = () => {
      query.genre = btn.dataset.genre!
      render()
    }),
)
color.onclick = () => {
  query.sort = query.sort ? '' : 'color'
  render()
}
empty.querySelector('button')!.onclick = () => {
  Object.assign(query, parseQuery(new URLSearchParams()))
  render()
  field.focus()
}
render(false)
