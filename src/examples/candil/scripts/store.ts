import { books, bookBySlug, euros } from '../data/books'
import { addItem, setQty, restore, totals } from '../lib/cart'
import { pickupDays, santanderNow } from '../lib/pickup'
const get = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
const key = 'candil-cart'
function read(k: string) {
  try {
    return localStorage.getItem(k) || ''
  } catch {
    return ''
  }
}
function save(k: string, value: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(value))
  } catch {}
}
let items = restore(read(key))
const checkout = get('#checkout')
const form = get<HTMLFormElement>('#checkout form')
function update() {
  get('#count').textContent = String(items.reduce((sum, i) => sum + i.qty, 0))
  if (!checkout) return
  checkout.hidden = !items.length
  get('#empty').hidden = !!items.length
  document.querySelectorAll<HTMLElement>('[data-line]').forEach((row) => {
    const item = items.find((i) => i.slug === row.dataset.line)
    row.hidden = !item
    if (!item) return
    const change = (qty: number) => {
      items = setQty(items, item.slug, qty)
      persist()
    }
    const button = (name: string) => row.querySelector<HTMLButtonElement>('[data-' + name + ']')!
    row.querySelector('output')!.textContent = String(item.qty)
    button('less').disabled = item.qty === 1
    button('more').disabled = item.qty >= bookBySlug(item.slug)!.stock
    button('less').onclick = () => change(item.qty - 1)
    button('more').onclick = () => change(item.qty + 1)
    button('remove').onclick = () => change(0)
  })
  const delivery = form.delivery.value
  form.direccion.disabled = form.direccion.parentElement.hidden = delivery === 'pickup'
  const { subtotal, shipping, total } = totals(items, delivery)
  get('#subtotal').textContent = euros(subtotal)
  get('#shipping').textContent = shipping ? euros(shipping) : 'Gratis'
  get('#total').textContent = euros(total)
}
function persist() {
  save(key, items)
  update()
}
update()
window.addEventListener('storage', (e) => {
  if (e.key === key || !e.key) {
    items = restore(read(key))
    update()
  }
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    items = restore(read(key))
    update()
  }
})
const code = () => 'C-' + crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase()
const address = 'Calle de la Lluvia 12, Santander'
function valid(f: HTMLFormElement) {
  let first: HTMLInputElement | undefined
  f.querySelectorAll('input').forEach((input) => {
    input.parentElement!.querySelector('.error')?.remove()
    input.removeAttribute('aria-invalid')
    if (input.disabled) return
    const value = input.value.trim()
    const message =
      input.name === 'telefono'
        ? /^(?:\+34)?[6789]\d{8}$/.test(value.replace(/[ -]/g, ''))
          ? ''
          : 'Escribe nueve cifras, por ejemplo 612 345 678.'
        : input.name === 'email'
          ? /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)
            ? ''
            : 'Escribe un correo como ana@ejemplo.es.'
          : input.name === 'direccion'
            ? value.length >= 8 && /\d{5}/.test(value)
              ? ''
              : 'Incluye la calle, el código postal de cinco cifras y la localidad.'
            : value.length >= 2
              ? ''
              : 'Escribe al menos dos letras de tu nombre.'
    if (!message) return
    first ??= input
    input.setAttribute('aria-invalid', 'true')
    const error = document.createElement('small')
    error.className = 'error'
    error.textContent = message
    input.after(error)
  })
  first?.focus()
  return !first
}
if (form) {
  form.onchange = update
  form.onsubmit = (e) => {
    e.preventDefault()
    if (!items.length || !valid(form)) return
    const pickup = form.delivery.value === 'pickup'
    const total = totals(items, form.delivery.value).total
    const list = items.map((i) => bookBySlug(i.slug)!.title + ' (' + i.qty + ')').join(', ')
    const gift = get<HTMLInputElement>('#gift').checked ? ' Con envoltorio de regalo.' : ''
    get('#receipt').textContent =
      'Pedido ' +
      code() +
      ' confirmado. ' +
      list +
      '. Total ' +
      euros(total) +
      '. ' +
      (pickup
        ? 'Recogida desde el ' + date(pickupDays(santanderNow())[0]) + ' en ' + address
        : 'Envío a ' + form.direccion.value) +
      '.' +
      gift +
      ' Demostración sin cobro.'
    items = []
    persist()
    get('#empty').hidden = true
    form.reset()
  }
}
const reserve = get<HTMLDialogElement>('#reserve')
const reservation = reserve.querySelector('form')!
const status = reserve.querySelector<HTMLElement>('[role=status]')!
const date = (d: Date) =>
  d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')
const reservationKey = 'candil-reservas'
function activeReservations() {
  try {
    const data = JSON.parse(read(reservationKey))
    if (Array.isArray(data)) return data.filter((r) => r?.expires > Date.now())
  } catch {}
  return []
}
save(reservationKey, activeReservations())
reserve.querySelector('button')!.onclick = () => reserve.close()
document.querySelectorAll<HTMLButtonElement>('[data-reserve]').forEach((btn) => {
  btn.onclick = () => {
    const book = bookBySlug(btn.dataset.reserve!)!
    reservation.hidden = false
    reservation.reset()
    reservation.querySelectorAll('.error').forEach((e) => e.remove())
    status.textContent = ''
    get('#selection').textContent = book.title + ' de ' + book.author + ', ' + euros(book.price)
    reservation.dia.replaceChildren(...pickupDays(santanderNow()).map((d) => new Option(date(d))))
    reserve.showModal()
    reservation.nombre.focus()
    reservation.onsubmit = (e) => {
      e.preventDefault()
      if (!valid(reservation) || !book.stock) return
      const id = code()
      const day = reservation.dia.value
      save(reservationKey, [
        ...activeReservations(),
        { id, slug: book.slug, day, expires: Date.now() + 7 * 86400000 },
      ])
      status.textContent =
        'Reserva ' + id + ' confirmada. Recoge tu libro el ' + day + ' en ' + address + '. Demostración.'
      reservation.hidden = true
      reserve.querySelector('button')!.focus()
    }
  }
})
document.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((btn) => {
  let timer: number
  btn.onclick = () => {
    const next = addItem(items, btn.dataset.buy!)
    btn.textContent =
      items.find((i) => i.slug === btn.dataset.buy)?.qty === bookBySlug(btn.dataset.buy!)?.stock
        ? 'Sin más unidades'
        : 'En la cesta'
    items = next
    persist()
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      get('#count').animate([{ transform: 'scale(1.4)' }, { transform: 'scale(1)' }], 220)
    clearTimeout(timer)
    timer = window.setTimeout(() => (btn.textContent = 'Comprar'), 1700)
  }
})
const bar = get('.bar')
if (bar)
  new IntersectionObserver(([entry]) => (bar.hidden = entry.isIntersecting)).observe(
    get('.detail .actions'),
  )
const now = santanderNow()
const meeting = new Date(now.getFullYear(), now.getMonth(), 1, 19)
function firstThursday() {
  meeting.setDate(1 + ((4 - meeting.getDay() + 7) % 7))
}
function advance() {
  meeting.setMonth(meeting.getMonth() + 1, 1)
  firstThursday()
}
firstThursday()
if (meeting <= now) advance()
if (get('#next')) get('#next').textContent = 'El ' + date(meeting) + ' leemos ' + books[6].title + '.'
document.querySelectorAll<HTMLElement>('.session time').forEach((time) => {
  time.textContent = date(meeting) + ' a las 19:00'
  const button = time.closest('article')!.querySelector('button')!
  button.onclick = () => {
    button.textContent = 'Plaza reservada'
    button.disabled = true
  }
  advance()
})
const menu = get<HTMLDialogElement>('#navigation')
get('#menu').onclick = () => menu.showModal()
menu.querySelector('button')!.onclick = () => menu.close()
const header = get('header')
let previous = scrollY
function trackHeader() {
  const y = Math.max(0, scrollY)
  if (Math.abs(y - previous) > 4 || y === 0) {
    header.classList.toggle('away', y > 64 && y > previous)
    previous = y
  }
  if (header.classList.contains('home'))
    header.classList.toggle('solid', y >= get('.opening').offsetHeight - 72)
}
trackHeader()
addEventListener('scroll', trackHeader, { passive: true })

// Only the selected edition leaves the page snapshot during navigation.
function shareEdition(destination: string | null | undefined, transition: ViewTransition | null) {
  if (!destination || !transition) return
  const target = new URL(destination)
  const link = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.grid a, .collection-row a'),
  ).find((a) => a.pathname === target.pathname)
  const render = link?.querySelector<HTMLElement>('[data-transition]')
  // A shelf link may point to the same edition as an offscreen collection card.
  if (!render) return
  const bounds = render.getBoundingClientRect()
  if (bounds.top >= innerHeight || bounds.bottom <= 0) return
  render.style.viewTransitionName = 'book-' + render.dataset.transition
  transition.finished.finally(() => render.style.removeProperty('view-transition-name'))
}
window.addEventListener('pageswap', (event) => {
  shareEdition(event.activation?.entry?.url, event.viewTransition)
})
window.addEventListener('pagereveal', (event) => {
  shareEdition(window.navigation?.activation?.from?.url, event.viewTransition)
})
