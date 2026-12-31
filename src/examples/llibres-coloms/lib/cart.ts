import { bookBySlug } from '../data/books'
export type Item = { slug: string; qty: number }
export function setQty(items: Item[], slug: string, qty: number) {
  const count = Number.isFinite(qty) ? Math.min(Math.floor(qty), bookBySlug(slug)?.stock ?? 0) : 0
  if (count <= 0) return items.filter((i) => i.slug !== slug)
  return items.some((i) => i.slug === slug)
    ? items.map((i) => (i.slug === slug ? { slug, qty: count } : i))
    : [...items, { slug, qty: count }]
}
export function addItem(items: Item[], slug: string) {
  return setQty(items, slug, 1 + (items.find((i) => i.slug === slug)?.qty ?? 0))
}
export function restore(raw: string): Item[] {
  try {
    const rows = JSON.parse(raw)
    if (Array.isArray(rows))
      return rows.reduce(
        (a: Item[], i) => (i && Number.isInteger(i.qty) ? setQty(a, i.slug, i.qty) : a),
        [],
      )
  } catch {}
  return []
}
export function totals(items: Item[], delivery: 'home' | 'pickup') {
  const subtotal = items.reduce((sum, i) => sum + i.qty * (bookBySlug(i.slug)?.price ?? 0), 0)
  const shipping = delivery === 'home' && subtotal > 0 && subtotal < 3000 ? 390 : 0
  return { subtotal, shipping, total: subtotal + shipping }
}
