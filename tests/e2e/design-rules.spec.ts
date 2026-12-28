import { expect, test } from '@playwright/test'
import { reviewed } from '../reviewed-sites'

for (const { paths } of reviewed) {
  for (const path of paths) {
    test.describe(path, () => {
      test.beforeEach(async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'chromium')
        const response = await page.goto(path)
        expect(response?.status()).toBe(200)
        await expect(page.locator('h1').first()).toBeAttached()
      })

      test('ningún título lleva etiqueta decorativa', async ({ page }) => {
        const labels = await page.locator('h1, h2').evaluateAll(headings =>
          headings.flatMap(heading => {
            const label = heading.previousElementSibling
            if (!label?.matches('p, span') || label.closest('[aria-live]') || label.querySelector('a[href]')) return []
            const text = label.textContent.trim()
            return text && text.length < 60 && parseFloat(getComputedStyle(label).fontSize) < 16
              ? [text] : []
          }),
        )
        expect(labels, `Etiquetas decorativas: ${labels.join(', ')}`).toEqual([])
      })

      test('ningún título arrastra una línea suelta debajo', async ({ page }) => {
        const labels = await page.locator('h1, h2').evaluateAll(headings =>
          headings.flatMap(heading => {
            const label = heading.nextElementSibling
            if (!label?.matches('p, span') || label.closest('[aria-live]') || label.querySelector('a, time')) return []
            const text = label.textContent.trim()
            return text && text.length < 60 && parseFloat(getComputedStyle(label).fontSize) < 14
              ? [text] : []
          }),
        )
        expect(labels, `Líneas sueltas: ${labels.join(', ')}`).toEqual([])
      })

      test('sin numeración decorativa', async ({ page }) => {
        const numbers = await page.locator('p:visible, span:visible').evaluateAll(elements =>
          elements
            .filter(element => !element.closest('[data-gallery], [data-title-block], [data-index], [data-live-plan]'))
            .map(element => element.textContent.trim())
            .filter(text => /^0\d(\s*\/.*)?$/.test(text)),
        )
        expect(numbers, `Numeración decorativa: ${numbers.join(', ')}`).toEqual([])
      })
    })
  }
}
