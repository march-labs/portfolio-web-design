// Keep the source context because a house can appear in both a scene and the index.
export function initSharedPhoto(): void {
  let marked: HTMLElement | undefined
  let route: { from: string; to: string; slug: string; context: string } | undefined
  let destination = ''
  let generation = 0
  function mark(photo?: HTMLElement | null) {
    marked?.style.removeProperty('view-transition-name')
    marked = photo ?? undefined
    if (marked) marked.style.viewTransitionName = 'mares-photo'
  }
  document.addEventListener('astro:before-preparation', event => {
    mark()
    const id = ++generation
    destination = ''
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const { from, to, sourceElement, navigationType, signal } = event
    const link = sourceElement?.closest('a')
    const scene = link?.closest('[data-scene]')
    const origin = (scene ?? link)?.querySelector<HTMLElement>('[data-shared-photo]')
    if (origin?.offsetWidth) {
      const context = scene ? '[data-scene]' : link?.matches('[data-index-row]') ? '[data-index]' : '[data-property]'
      route = { from: from.href, to: to.href, slug: origin.dataset.sharedPhoto!, context }
    } else if (navigationType !== 'traverse') {
      route = undefined
    }
    if (!route) return
    const source = route.context + ' [data-shared-photo="' + route.slug + '"]'
    const target = '[data-shared-target="' + route.slug + '"]'
    const forward = from.href === route.from && to.href === route.to
    if (!forward && !(from.href === route.to && to.href === route.from)) return
    const photo = document.querySelector<HTMLElement>(forward ? source : target)
    if (!photo?.offsetWidth) return
    mark(photo)
    destination = forward ? target : source
    signal.addEventListener('abort', () => { if (generation === id) mark() }, { once: true })
  })
  document.addEventListener('astro:before-swap', event => {
    const id = generation
    const cleanup = () => { if (generation === id) mark() }
    event.viewTransition.finished.then(cleanup, cleanup)
  })
  document.addEventListener('astro:after-swap', () => {
    if (destination) mark(document.querySelector<HTMLElement>(destination))
  })
}
