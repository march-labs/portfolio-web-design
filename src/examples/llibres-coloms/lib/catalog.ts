import spectrum from '../data/spectrum.json'
import type { Book } from '../data/books'
const normal = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
export function parseQuery(p: URLSearchParams) {
  return {
    q: p.get('q') || '',
    genre: p.get('genre') || '',
    binding: p.get('binding') || '',
    sort: p.get('sort') === 'color' ? 'color' : '',
  }
}
type Query = ReturnType<typeof parseQuery>
export function toParams(q: Query) {
  return new URLSearchParams(Object.entries(q).filter(([, v]) => v))
}
export function filterBooks(books: Book[], q: Query) {
  const result = books.filter(
    (b) =>
      normal(b.title + ' ' + b.author).includes(normal(q.q)) &&
      (!q.genre || q.genre === b.genre) &&
      (!q.binding || q.binding === b.binding),
  )
  if (q.sort) result.sort((a, b) => spectrum.indexOf(a.slug) - spectrum.indexOf(b.slug))
  return result
}
