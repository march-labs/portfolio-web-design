export function initDay(root: HTMLElement, { signal }: { signal: AbortSignal; reduce: boolean }): void {
  const afternoon = root.querySelector<HTMLElement>('[data-scene="tarde"]')!
  const night = root.querySelector<HTMLElement>('[data-index]')!
  const valuation = root.querySelector('.valuation-cta')!
  function update() {
    const middle = innerHeight / 2
    document.body.dataset.light = valuation.getBoundingClientRect().top < innerHeight ? 'manana'
      : night.getBoundingClientRect().top <= middle ? 'noche'
      : afternoon.getBoundingClientRect().top <= middle ? 'tarde' : 'manana'
  }
  update()
  const observer = new IntersectionObserver(update, { rootMargin: '-49% 0px -49% 0px' })
  const morning = new IntersectionObserver(update)
  morning.observe(valuation)
  signal.addEventListener('abort', () => morning.disconnect(), { once: true })
  root.querySelectorAll('[data-scene], [data-index], .selling, .valuation-cta, .hero, footer').forEach(el => observer.observe(el))
  signal.addEventListener('abort', () => observer.disconnect(), { once: true })
}
