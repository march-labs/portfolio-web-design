export {}
const el = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const motion = document.documentElement.classList.contains('motion')
const strip = el('.strip')
const legend = el('.legend')
const shelf = el('.shelf')
let keyboardOffset: number | undefined
strip.querySelectorAll('a').forEach((link) => {
  link.onmouseenter = () => {
    legend.textContent = link.dataset.caption!
  }
  link.onmouseleave = () => {
    legend.textContent = ''
  }
  link.onfocus = () => {
    if (!link.matches(':focus-visible')) return
    legend.textContent = link.dataset.caption!
    if (!motion) return
    keyboardOffset = Math.max(
      0,
      Math.min(
        strip.offsetWidth - shelf.clientWidth,
        link.offsetLeft + (link.offsetWidth - shelf.clientWidth) / 2,
      ),
    )
    strip.style.transform = 'translateX(' + -keyboardOffset + 'px)'
  }
  link.onblur = () => {
    legend.textContent = ''
    keyboardOffset = undefined
  }
})

function scenes() {
  const opening = el('.opening'),
    stage = el('.stage')
  const intro = el('.intro'),
    lamp = el('.lamp'),
    sunrise = el('.sunrise')
  let current = 0,
    raf = 0,
    pointer = 0,
    light = 0,
    start = 0,
    travel = 0
  function schedule() {
    if (!raf) raf = requestAnimationFrame(draw)
  }
  const fine = matchMedia('(hover: hover) and (pointer: fine)')
  stage.onpointermove = (event) => {
    if (!fine.matches) return
    pointer = (event.clientX / stage.clientWidth - 0.5) * 12
    schedule()
  }
  stage.onpointerleave = () => {
    pointer = 0
    schedule()
  }
  strip.addEventListener('focusout', schedule)
  const gallery = el('.gallery'),
    art = el('.art'),
    mosaic = el('.mosaic'),
    focus = el('.focus'),
    panel = el('aside')
  const lead = el('.gallery h2'),
    painting = el('.focus>img')
  let dx = 0,
    dy = 0,
    sx = 1,
    sy = 1,
    previousZoom = -1
  function measure() {
    const overflow = strip.offsetWidth - shelf.clientWidth
    start = overflow * 0.04
    travel =
      shelf.clientWidth > 800 ? overflow * 0.45 : Math.min(overflow * 0.32, stage.clientHeight)
    const tile = el('.mosaic [data-featured]')
    const w = gallery.clientWidth,
      h = gallery.clientHeight
    dx = tile.offsetLeft + tile.offsetWidth / 2 - w / 2
    dy = mosaic.offsetTop + tile.offsetTop + tile.offsetHeight / 2 - h / 2
    sx = w / tile.offsetWidth
    sy = h / tile.offsetHeight
    mosaic.style.transformOrigin =
      tile.offsetLeft +
      tile.offsetWidth / 2 +
      'px ' +
      (tile.offsetTop + tile.offsetHeight / 2) +
      'px'
    previousZoom = -1
    schedule()
  }
  function draw() {
    raf = 0
    const target = clamp(
      -opening.getBoundingClientRect().top / (opening.clientHeight - stage.clientHeight),
    )
    const p = clamp(-art.getBoundingClientRect().top / (art.clientHeight - gallery.clientHeight))
    current += 0.24 * (target - current)
    if (Math.abs(current - target) < 0.001) current = target
    else schedule()
    light += (pointer - light) * 0.065
    if (Math.abs(pointer - light) > 0.01) schedule()
    lamp.style.transform = 'translateX(' + light + '%)'
    strip.style.transform = 'translateX(' + -(keyboardOffset ?? start + travel * current) + 'px)'
    // Keep the reveal registered to native scroll, even on a jump to the collection.
    const rise = clamp((target - 0.55) / 0.45)
    sunrise.style.transform =
      'translateY(' + (1 - rise) * 100 + '%) scaleX(' + (1 + rise * 0.3) + ')'
    intro.style.opacity = String(clamp(1 - rise * 4))
    const covered = rise >= 0.25
    if (intro.inert !== covered) {
      intro.inert = covered
      shelf.inert = covered
    }
    document.body.classList.toggle('bright', rise > 0.66)
    if (p === previousZoom) return
    previousZoom = p
    const z = clamp(p / 0.7) ** 2
    lead.style.opacity = String(clamp(1 - p * 6))
    // Keep the chosen tile registered with the full resolution crop throughout the zoom.
    const x = dx * (1 - z),
      y = dy * (1 - z)
    const scale = 1 + (Math.max(sx, sy) - 1) * z
    mosaic.style.transform = 'translate(' + -dx * z + 'px,' + -dy * z + 'px) scale(' + scale + ')'
    // Clip the larger image to the expanding tile without stretching the painting.
    const width = Math.min(1, scale / sx),
      height = Math.min(1, scale / sy)
    const crop = Math.max(width, height)
    focus.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + width + ',' + height + ')'
    painting.style.transform = 'scale(' + crop / width + ',' + crop / height + ')'
    focus.style.opacity = String(clamp((p - 0.36) * 8))
    panel.style.transform = 'translateY(' + (1 - clamp((p - 0.72) / 0.26)) * 101 + '%)'
    panel.inert = p < 0.75
    mosaic.style.opacity = z === 1 ? '0' : '1'
  }
  addEventListener('scroll', schedule, { passive: true })
  const observer = new ResizeObserver(measure)
  observer.observe(gallery)
  observer.observe(lead)
  observer.observe(strip)
  observer.observe(stage)
  measure()
}
if (motion) scenes()
const row = el('.collection-row'),
  captions = el('.captions')
const links = Array.from(row.querySelectorAll('a'))
const prev = el<HTMLButtonElement>('.prev'),
  next = el<HTMLButtonElement>('.next')
let index = Array.from(captions.children).findIndex((c) => !c.hasAttribute('hidden')),
  step = 0,
  pending = false,
  drag = false,
  origin = 0,
  left = 0
function refresh() {
  pending = false
  const position = row.scrollLeft / step
  links.forEach((link, i) => {
    const distance = motion ? Math.abs(position - i) : Math.abs(Math.round(position) - i)
    const transform = 'scale(' + (1 - 0.28 * clamp(distance)) + ')'
    if (link.style.transform !== transform) link.style.transform = transform
  })
  const active = Math.max(0, Math.min(links.length - 1, Math.round(position)))
  if (active === index) return
  const outgoing = captions.children[index] as HTMLElement
  outgoing.inert = true
  if (motion) {
    const fade = outgoing.animate([{ opacity: 1 }, { opacity: 0 }], 120)
    fade.onfinish = () => {
      if (outgoing.inert) outgoing.hidden = true
    }
  } else outgoing.hidden = true
  index = active
  const caption = captions.children[index] as HTMLElement
  caption.getAnimations().forEach((a) => a.cancel())
  caption.inert = false
  caption.hidden = false
  if (motion) caption.animate([{ opacity: 0 }, { opacity: 1 }], 180)
  prev.disabled = index === 0
  next.disabled = index === links.length - 1
}
function center(i: number) {
  row.scrollTo({ left: i * step, behavior: motion ? 'smooth' : 'instant' })
}
function resize() {
  step = parseFloat(getComputedStyle(links[0]).width)
  row.scrollLeft = index * step
  refresh()
}
new ResizeObserver(resize).observe(row)
resize()
row.onscroll = () => {
  if (!pending) {
    pending = true
    requestAnimationFrame(refresh)
  }
}
prev.onclick = () => center(index - 1)
next.onclick = () => center(index + 1)
row.onkeydown = (e) => {
  if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
    e.preventDefault()
    center(index + (e.key === 'ArrowRight' ? 1 : -1))
  }
}
links.forEach((a, i) => {
  a.draggable = false
  a.onfocus = () => {
    if (a.matches(':focus-visible')) center(i)
  }
  a.onclick = (e) => {
    if (drag || i !== index) {
      e.preventDefault()
      if (!drag) center(i)
    }
  }
})
row.onpointerdown = (e) => {
  drag = false
  if (e.pointerType !== 'mouse' || e.button !== 0) return
  origin = e.clientX
  left = row.scrollLeft
  row.onpointermove = (ev) => {
    if (!ev.buttons || (Math.abs(ev.clientX - origin) < 5 && !drag)) return
    drag = true
    row.setPointerCapture(ev.pointerId)
    row.style.scrollSnapType = 'none'
    row.scrollLeft = left + origin - ev.clientX
  }
}
function release() {
  row.onpointermove = null
  row.style.scrollSnapType = ''
  if (drag) center(Math.round(row.scrollLeft / step))
  drag = false
}
addEventListener('pointerup', release)
addEventListener('pointercancel', release)
