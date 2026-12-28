import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { reviewed } from '../reviewed-sites'

function styles(name: string) {
  const root = join('src/examples', name)
  return readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter(file => /\.(css|astro)$/.test(file))
    .flatMap(file => {
      const source = readFileSync(join(root, file), 'utf8')
      if (file.endsWith('.css')) return [source]
      return Array.from(source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi), match => match[1])
    })
    .join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '')
}

for (const { name } of reviewed) {
  test(`${name} cumple las reglas de movimiento y pulsación`, () => {
    const css = styles(name)
    for (const pattern of [/transition:\s*all\b/g, /\bease-in\b(?!-out)/g, /scale\(0\)/g]) {
      expect.soft(css.match(pattern) ?? [], 'Valores de CSS prohibidos').toEqual([])
    }
    expect(/:active/.test(css), 'Falta el estado :active').toBe(true)
  })
}
