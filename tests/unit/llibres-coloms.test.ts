import spectrum from '../../src/examples/llibres-coloms/data/spectrum.json'
import { test, expect } from 'vitest'
import { books } from '../../src/examples/llibres-coloms/data/books'
import {
  filterBooks,
  parseQuery,
  toParams,
} from '../../src/examples/llibres-coloms/lib/catalog'
import { addItem, setQty, totals, restore } from '../../src/examples/llibres-coloms/lib/cart'
import { pickupDays } from '../../src/examples/llibres-coloms/lib/pickup'

test('catalogue and shareable search', () => {
  expect(new Set(books.map((b) => b.slug)).size).toBe(48)
  const q = parseQuery(new URLSearchParams('q=PENAS+arriba&genre=novela'))
  expect(parseQuery(toParams(q))).toEqual(q)
  expect(filterBooks(books, q).map((b) => b.title)).toEqual(['Peñas arriba'])
})
test('basket discards invalid lines and respects stock and shipping', () => {
  const { slug, stock, price } = books.find((b) => b.price >= 1500 && b.stock >= 2)!
  expect(restore('[null,{"slug":"gone","qty":1}]')).toEqual([])
  expect(restore('{')).toEqual([])
  const lines = addItem([], slug)
  expect(totals(lines, 'home')).toEqual({ subtotal: price, shipping: 390, total: price + 390 })
  expect(totals(lines, 'pickup').shipping).toBe(0)
  expect(setQty(lines, slug, 100)[0].qty).toBe(stock)
  expect(totals(setQty(lines, slug, 2), 'home').shipping).toBe(0)
  expect(setQty(lines, slug, 0)).toEqual([])
})
test('local closing times and Sunday', () => {
  for (const [day, hour, first] of [
    [4, 17, 4],
    [4, 18, 5],
    [5, 12, 5],
    [5, 13, 7],
    [6, 10, 7],
  ]) {
    const days = pickupDays(new Date(2026, 11, day, hour))
    expect(days).toHaveLength(5)
    expect(days[0].getDate()).toBe(first)
    expect(days.every((d) => d.getDay())).toBe(true)
  }
})
test('sold out books and repeated edits keep the basket sane', () => {
  const sold = books.find((b) => !b.stock)!
  expect(addItem([], sold.slug)).toEqual([])
  const two = addItem(addItem([], books[0].slug), books[1].slug)
  expect(setQty(two, books[0].slug, 3).map((i) => i.slug)).toEqual([books[0].slug, books[1].slug])
  expect(totals([], 'home')).toEqual({ subtotal: 0, shipping: 0, total: 0 })
})
test('colour order and binding', () => {
  const q = parseQuery(new URLSearchParams('binding=bolsillo&sort=color'))
  const result = filterBooks(books, q)
  expect(result.length).toBeGreaterThan(0)
  expect(result.every((b) => b.binding === 'bolsillo')).toBe(true)
  const slugs = result.map((b) => b.slug)
  expect(slugs).toEqual(spectrum.filter((slug) => slugs.includes(slug)))
})
test('spectrum contains each of the 48 catalogue slugs once', () => {
  expect(spectrum).toHaveLength(48)
  expect([...spectrum].sort()).toEqual(books.map((b) => b.slug).sort())
})
