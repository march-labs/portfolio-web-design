import { expect, test } from '@playwright/test'
const home = '/llibres-coloms/'
const detail = home + 'libro/rimas-y-leyendas/'
test('paint reveals the interactive catalogue and the drop opens a book', async ({
  page,
  reducedMotion,
}) => {
  await page.goto(home)
  const canvas = page.locator('canvas')
  if (reducedMotion === 'reduce') await expect(canvas).toBeHidden()
  else await expect(canvas).toBeVisible()
  await page.getByText('Ver los libros').click()
  await expect(canvas).toBeHidden()
  await expect(page.locator('h1')).not.toBeInViewport()
  const heading = page.getByRole('heading', { name: '48 libros' })
  await expect(heading).toBeInViewport()
  await heading.click()
  await expect(page.locator('.brand span')).toBeVisible()
  await expect(page.locator('.grid img')).toHaveCount(48)
  expect(
    await page
      .locator('.grid img')
      .evaluateAll((imgs) =>
        imgs.every((img) => /\/libros\/[a-z-]+\.webp$/.test(img.getAttribute('src')!)),
      ),
  ).toBe(true)
  if (reducedMotion !== 'reduce')
    await page.evaluate(() =>
      document.addEventListener('click', () =>
        sessionStorage.setItem('drop', String(!document.querySelector('canvas')!.hidden)),
      ),
    )
  await page.locator('.grid a').first().click()
  await expect(page).toHaveURL(new RegExp(detail + '$'))
  if (reducedMotion !== 'reduce')
    expect(await page.evaluate(() => sessionStorage.getItem('drop'))).toBe('true')
  await expect(page.locator('.related a')).toHaveCount(4)
  await page.goBack()
  await expect(canvas).toBeHidden()
  await expect(heading).toBeInViewport()
})
test('shared filters and colour sorting', async ({ page }) => {
  await page.goto(home + '#libros')
  const books = page.locator('.grid a:visible')
  await page.locator('#color').click()
  await expect(books.first()).not.toHaveAttribute('data-slug', 'rimas-y-leyendas')
  await page.locator('[data-genre=poesia]').click()
  await page.locator('.toolbar select').selectOption('tapa blanda')
  const search = page.getByRole('searchbox')
  await search.fill('canigo')
  await expect(books).toHaveCount(1)
  await expect(page).toHaveURL(/q=canigo&genre=poesia&binding=tapa\+blanda&sort=color/)
  await page.reload()
  await expect(books.first()).toContainText('Canigó')
  await search.fill('xxxx')
  await page.getByText('Limpiar filtros').click()
  await expect(books).toHaveCount(48)
  await expect(books.first()).toContainText('Rimas')
})
test('pickup, validation and checkout', async ({ page }) => {
  await page.goto(detail)
  await page.locator('.detail [data-reserve]').click()
  const dialog = page.getByRole('dialog')
  await dialog.getByText('Confirmar reserva').click()
  await expect(dialog.locator('[aria-invalid=true]')).toHaveCount(2)
  await dialog.getByLabel('Nombre').fill('Ana')
  await dialog.getByLabel('Teléfono').fill('612345678')
  await dialog.getByText('Confirmar reserva').click()
  await expect(dialog.getByRole('status')).toContainText('Girona')
  await page.keyboard.press('Escape')
  await page.locator('.detail [data-buy]').click()
  await page.getByText('Cesta (1)').click()
  await page.locator('#checkout').getByLabel('Nombre').fill('Ana')
  await page.getByLabel('Correo electrónico').fill('ana@example.org')
  await page.getByText('Confirmar pedido').click()
  await expect(page.locator('#receipt')).toContainText('confirmado')
})
test('without WebGL the hero remains in flow', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto(home)
  await expect(page.locator('canvas')).toBeHidden()
  await page.getByText('Ver los libros').click()
  await expect(page.locator('#libros h2')).toBeInViewport()
  await page.locator('.grid a').first().click()
  await expect(page).toHaveURL(new RegExp(detail + '$'))
})
for (const [width, height] of [
  [375, 812],
  [820, 1180],
  [844, 390],
  [1440, 900],
])
  test('fits ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    for (const path of [home, detail, home + 'cesta/']) {
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  })

test('the catalogue remains reachable without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  try {
    await page.goto(home)
    await expect(page.locator('canvas')).toBeHidden()
    await page.getByText('Ver los libros').click()
    await expect(page.locator('#libros h2')).toBeInViewport()
    await expect(page.locator('.grid a')).toHaveCount(48)
  } finally {
    await page.close()
  }
})
