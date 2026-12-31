import classics from './classics.json'
import additions from './newbooks.json'
import order from './order.json'
import tones from './tones.json'
export const genres = {
  novela: 'Novela',
  poesia: 'Poesía',
  misterio: 'Misterio',
  aventura: 'Aventura',
  ensayo: 'Ensayo',
  teatro: 'Teatro',
}
export const formats = ['tapa dura', 'tapa blanda', 'bolsillo'] as const
export interface Book {
  slug: string
  title: string
  author: string
  year: number
  genre: keyof typeof genres
  price: number
  pages: number
  binding: (typeof formats)[number]
  stock: number
  synopsis: string
  opening?: string
  bg: string
  ink: string
}
const entries = { ...classics, ...additions }
export const books: Book[] = order.map((slug, i) => {
  const key = slug as keyof typeof entries
  const [bg, ink] = tones[key]
  return {
    ...entries[key],
    slug,
    bg,
    ink,
    stock: i === 18 || i === 36 ? 0 : 1 + ((i * 5 + 3) % 6),
  } as Book
})
export const bookBySlug = (slug: string) => books.find((b) => b.slug === slug)
export const euros = (n: number) => (n / 100).toFixed(2).replace('.', ',') + ' €'
