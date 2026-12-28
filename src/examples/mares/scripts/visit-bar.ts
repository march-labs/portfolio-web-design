export function initVisitBar(bar: HTMLElement, signal: AbortSignal): void {
  const visit = document.getElementById('visita')!
  const footer = document.querySelector('footer')!
  const summary = document.querySelector('.detail-intro')!
  const price = summary.querySelector('strong')!
  function update() {
    bar.hidden = [visit, footer, matchMedia('(max-width:767px)').matches ? price : summary].some(element => {
      const rect = element.getBoundingClientRect()
      return rect.top < innerHeight && rect.bottom > 0
    })
  }
  update()
  const observer = new IntersectionObserver(update)
  observer.observe(summary)
  observer.observe(price)
  observer.observe(visit)
  observer.observe(footer)
  signal.addEventListener('abort', () => observer.disconnect(), { once: true })
}
