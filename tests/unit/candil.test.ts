import { test, expect } from 'vitest'
import { books } from '../../src/examples/candil/data/books'
import { filterBooks, parseQuery, toParams } from '../../src/examples/candil/lib/catalog'
import { addItem, setQty, totals, restore } from '../../src/examples/candil/lib/cart'
import { pickupDays } from '../../src/examples/candil/lib/pickup'

test('catalogue and shareable search', () => {
  expect(new Set(books.map((b) => b.slug)).size).toBe(24)
  const q = parseQuery(new URLSearchParams('q=PENAS+arriba&genre=novela'))
  expect(parseQuery(toParams(q))).toEqual(q)
  expect(filterBooks(books, q).map((b) => b.title)).toEqual(['Peñas arriba'])
})
test('basket discards invalid lines and respects stock and shipping', () => {
  const { slug, stock, price } = books[0]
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
test('each clothbound edition has reading material and a render slug', () => {
  for (const book of books) {
    expect(book.slug).toMatch(/^[a-z]+(-[a-z]+)*$/)
    expect(book.binding).toBe('tapa dura')
    expect(book.opening || book.note).toBeTruthy()
  }
})
