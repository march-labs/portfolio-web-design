import { test, expect } from '@playwright/test'
test('find, reserve and collect', async ({ page }) => {
  await page.goto('/candil/libros/')
  await page.locator('[name=q]').fill('penas arriba')
  await page.locator('.grid a:visible').click()
  await page.getByText('Reservar en tienda', { exact: true }).first().click()
  await page.locator('dialog[open] [name=nombre]').fill('Ana')
  await page.locator('[name=telefono]').fill('612345678')
  await page.getByText('Confirmar reserva').click()
  await expect(page.getByText(/Reserva C-/)).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByText('Comprar', { exact: true }).first().click()
  await page.getByText('Cesta (1)').click()
  await page.locator('[name=nombre]').first().fill('Ana')
  await page.locator('[name=email]').first().fill('ana@example.org')
  await page.getByText('Confirmar pedido').click()
  await expect(page.getByText(/Pedido C-/)).toBeVisible()
})
test('damaged storage leaves a usable empty basket', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('candil-cart', '{roto')
    localStorage.setItem('candil-reservas', '7')
  })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/candil/cesta/')
  await expect(page.locator('#empty')).toBeVisible()
  await expect(page.locator('#checkout')).toBeHidden()
  expect(errors).toEqual([])
})
test('sold out book cannot be bought or reserved', async ({ page }) => {
  await page.goto('/candil/libro/mujercitas/')
  await expect(page.getByText(/Agotado por ahora/)).toBeVisible()
  await expect(page.locator('.detail [data-buy]').first()).toBeDisabled()
  await expect(page.locator('.detail [data-reserve]').first()).toBeDisabled()
})
test('basket recalculates delivery and quantities', async ({ page }) => {
  await page.goto('/candil/libro/la-metamorfosis/')
  await page.locator('.detail [data-buy]').first().click()
  await page.goto('/candil/cesta/')
  await expect(page.locator('#total')).toHaveText('9,90 €')
  await page.getByText('Envío a casa').click()
  await expect(page.locator('#total')).toHaveText('13,80 €')
  await expect(page.locator('[name=direccion]')).toBeVisible()
  const line = page.locator('[data-line]:visible')
  for (const n of [2, 3, 4]) {
    await line.locator('[data-more]').click()
    await expect(line.locator('output')).toHaveText(String(n))
  }
  await expect(page.locator('#shipping')).toHaveText('Gratis')
  await page.getByText('Confirmar pedido').click()
  await expect(page.locator('.error')).toHaveCount(3)
  await line.locator('[data-remove]').click()
  await expect(page.locator('#empty')).toBeVisible()
})
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [844, 390],
  [1440, 900],
]) {
  test('shelf and collection at ' + width, async ({ page, reducedMotion }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/candil/')
    await page.evaluate(() => document.fonts.ready)
    const stage = page.locator('.stage')
    const strip = stage.locator('.strip')
    const first = (await strip.boundingBox())!
    expect(first.width).toBeGreaterThan(width)
    await expect(strip.locator('a:not([tabindex="-1"])')).toHaveCount(24)
    if (reducedMotion === 'reduce') {
      await expect(stage).toHaveCSS('position', 'relative')
      await expect(stage.locator('.shelf')).toHaveCSS('overflow-x', 'auto')
    } else {
      let previous = Infinity
      for (let i = 0; i < 12; i++) {
        await page.evaluate(
          async (y) => {
            scrollTo(0, y)
            await new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            )
          },
          Math.round((i * height) / 11),
        )
        if (i) await expect.poll(async () => (await strip.boundingBox())!.x).toBeLessThan(previous)
        const box = (await strip.boundingBox())!
        expect(box.y).toBe(first.y)
        expect(box.height).toBe(first.height)
        expect(box.width).toBeCloseTo(first.width, 2)
        previous = box.x
        const visible = await stage.evaluate((s) =>
          Array.from(s.querySelectorAll('h1,.intro a'))
            .filter((n) => n.checkVisibility({ opacityProperty: true }))
            .map((n) => n.getBoundingClientRect().toJSON()),
        )
        if (!i) expect(visible).toHaveLength(3)
        if (i === 11) expect(visible).toHaveLength(0)
        for (const r of visible) {
          expect(r.left).toBeGreaterThanOrEqual(0)
          expect(r.right).toBeLessThanOrEqual(width)
          expect(r.top).toBeGreaterThanOrEqual(0)
          expect(r.bottom).toBeLessThan(box.y + box.height * 0.18)
        }
      }
    }
    const row = page.locator('.collection-row')
    await expect(row.locator('a')).toHaveCount(24)
    await expect(row).toHaveCSS('overflow-y', 'hidden')
    expect(await row.evaluate((r) => r.scrollHeight === r.clientHeight)).toBe(true)
    await expect(page.locator('.captions > div:not([inert]) h2:visible')).toHaveText(
      'Orgullo y prejuicio',
    )
    await row.press('ArrowRight')
    await expect(page.locator('.captions > div:not([inert]) h2:visible')).toHaveText('Jane Eyre')
  })
}
test('mobile menu returns focus on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/candil/')
  const menu = page.getByRole('button', { name: 'Menú' })
  await menu.click()
  await expect(page.locator('#navigation')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
})
test('switch the book from front to spine and back', async ({ page }) => {
  await page.goto('/candil/libro/niebla/')
  await page.getByRole('button', { name: 'Lomo' }).click()
  await expect(page.locator('.turn img').last()).toHaveCSS('opacity', '1')
  const box = (await page.locator('.turn .volume').boundingBox())!
  await page.mouse.move(box.x + 100, box.y + box.height * 0.65)
  await page.mouse.down()
  await page.mouse.move(box.x + 200, box.y + box.height * 0.65)
  await page.mouse.up()
  await expect(page.getByRole('button', { name: 'Portada' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
test('the collection uses the centred title for checkout and navigation', async ({ page }) => {
  await page.goto('/candil/')
  await page.locator('.next').click()
  const selected = page.locator('.captions>div:not([hidden],[inert])')
  await expect(selected.locator('h2')).toHaveText('Jane Eyre')
  await selected.getByText('Comprar').click()
  await expect(selected.locator('[data-buy]')).toHaveText('En la cesta')
  await expect(page.locator('#count')).toHaveText('1')
  await selected.getByText('Ver el libro').click()
  await expect(page).toHaveURL(/libro\/jane-eyre\/$/)
})
test('moods survive reload and can be cleared', async ({ page }) => {
  await page.goto('/candil/libros/')
  const tab = page.getByRole('button', { name: 'Para regalar' })
  await tab.click()
  await expect(page).toHaveURL(/mood=regalo/)
  await page.reload()
  await expect(tab).toHaveAttribute('aria-pressed', 'true')
  await page.locator('#clear').click()
  await expect(page.locator('.grid a:visible')).toHaveCount(24)
  await expect(page).toHaveURL(/libros\/$/)
})
test('the shelf scrolls natively without scripting and with reduced data', async ({
  browser,
  baseURL,
}) => {
  for (const javaScriptEnabled of [false, true]) {
    const page = await browser.newPage({
      baseURL,
      javaScriptEnabled,
      viewport: { width: 390, height: 844 },
    })
    if (javaScriptEnabled)
      await page.addInitScript(() =>
        Object.defineProperty(navigator, 'connection', { value: { saveData: true } }),
      )
    await page.goto('/candil/')
    await expect(page.locator('.stage')).toHaveCSS('position', 'relative')
    await expect(page.locator('.opening')).toHaveCSS('height', '844px')
    await expect(page.locator('.intro')).toBeInViewport()
    await expect(page.locator('.shelf')).toHaveCSS('overflow-x', 'auto')
    await expect(page.locator('.shelf')).toHaveCSS('overflow-y', 'hidden')
    await page.close()
  }
})

test('a vertical touch starting on a book scrolls only the page', async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  await page.goto('/candil/')
  const row = page.locator('.collection-row')
  await row.evaluate((element) => element.scrollIntoView({ block: 'start' }))
  const before = await row.evaluate((element) => ({ y: scrollY, left: element.scrollLeft }))
  const session = await page.context().newCDPSession(page)
  for (let i = 0; i <= 10; i++) {
    await session.send('Input.dispatchTouchEvent', {
      type: i === 0 ? 'touchStart' : i === 10 ? 'touchEnd' : 'touchMove',
      touchPoints: i === 10 ? [] : [{ x: 195, y: 300 - i * 20 }],
    })
  }
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before.y + 50)
  expect(await row.evaluate((element) => [element.scrollTop, element.scrollLeft])).toEqual([
    0,
    before.left,
  ])
  await page.close()
})

for (const [width, height] of [
  [390, 844],
  [844, 390],
  [1440, 900],
]) {
  test(
    'swipe over shelf and tap a book at ' + width,
    async ({ browser, baseURL, reducedMotion }) => {
      const page = await browser.newPage({
        baseURL,
        viewport: { width, height },
        hasTouch: true,
        isMobile: true,
        reducedMotion,
      })
      await page.goto('/candil/')
      const session = await page.context().newCDPSession(page)
      for (let i = 0; i <= 10; i++) {
        await session.send('Input.dispatchTouchEvent', {
          type: i === 0 ? 'touchStart' : i === 10 ? 'touchEnd' : 'touchMove',
          touchPoints: i === 10 ? [] : [{ x: width / 2, y: height * (0.8 - i * 0.03) }],
        })
      }
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50)
      await page.goto('/candil/')
      const book = await page.locator('.strip a').evaluateAll((links) => {
        const link = links.find((a) => {
          const r = a.getBoundingClientRect()
          return r.left > 0 && r.right < innerWidth
        })!
        const r = link.getBoundingClientRect()
        return { x: r.x + r.width / 2, y: r.y + r.height / 2, href: (link as HTMLAnchorElement).href }
      })
      await page.touchscreen.tap(book.x, book.y)
      await expect(page).toHaveURL(book.href)
      await page.close()
    },
  )
}

test('keyboard focus brings shelf books into the light and identifies them', async ({ page }) => {
  await page.goto('/candil/')
  await page.locator('.intro .button').focus()
  await page.keyboard.press('Tab')
  const first = page.locator('.strip a').first()
  await expect(first).toBeFocused()
  await expect(first).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator('.legend')).toHaveText('Fortunata y Jacinta — Benito Pérez Galdós')
  await page.locator('.intro .primary').click()
  await expect(page.locator('.collection-row')).toBeInViewport()
})
