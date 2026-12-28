import { expect, test } from '@playwright/test'

const base = '/mares/'
const detail = base + 'propiedades/patio-de-sant-jaume/'

test('los filtros guardan la URL y actualizan listado y mapa', async ({ page }) => {
  await page.goto(base + 'propiedades/')
  await page.getByLabel('Operación').selectOption('alquiler')
  await page.getByLabel('Barrio').selectOption('santa-catalina')
  await expect(page).toHaveURL(/operacion=alquiler&barrio=santa-catalina/)
  await expect(page.locator('[data-count]')).toHaveText('1 vivienda')
  await expect(page.getByRole('heading', { name: 'Casa del Mercat' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Ático del Molinar' })).toBeHidden()
  await page.getByRole('button', { name: 'Mapa', exact: true }).click()
  await expect(page).toHaveURL(/vista=mapa/)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Mapa', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-map-results] svg [data-pin]:visible')).toHaveCount(1)
})

test('la galería admite teclado y restaura el foco al cerrar con Esc', async ({ page }) => {
  await page.goto(detail)
  const opener = page.getByRole('button', { name: 'Ampliar imagen 1' })
  await opener.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Shift+Tab')
  await expect(dialog.getByRole('button', { name: 'Imagen siguiente' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.locator('[data-frame-count]')).toHaveText('2 / 3')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
})

test('la cuota cambia al editar el interés y el plazo', async ({ page }) => {
  await page.goto(detail)
  const output = page.locator('[data-payment]')
  const initial = await output.textContent()
  await page.getByLabel('Interés anual (%)').fill('0')
  await expect(output).not.toHaveText(initial!)
  await page.getByLabel('Plazo (años)').fill('20')
  await expect(output).toHaveText('2.283 €/mes')
})

test('el valorador mantiene los datos de los pasos y muestra una horquilla', async ({ page }) => {
  await page.goto(base + 'vender/')
  await page.getByLabel('Barrio').selectOption('genova')
  await page.getByRole('button', { name: /Continuar/ }).click()
  await page.getByLabel('Superficie construida (m²)').fill('100')
  await page.getByRole('button', { name: /Continuar/ }).click()
  await page.getByRole('button', { name: /Calcular valoración/ }).click()
  await expect(page.locator('[data-range]')).toHaveText('520.800 € – 599.200 €')
  await expect(page.getByRole('button', { name: /Pedir una valoración personalizada/ })).toBeVisible()
})

test('los scripts se inicializan al navegar con ClientRouter y al volver', async ({ page }) => {
  await page.goto(base)
  await page.evaluate(() => Object.defineProperty(window, 'maresTestNavigation', { value: 'persistente' }))
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Propiedades' }).click()
  await expect(page).toHaveURL(base + 'propiedades/')
  expect(await page.evaluate(() => Reflect.get(window, 'maresTestNavigation'))).toBe('persistente')
  await page.getByLabel('Barrio').selectOption('casco-antiguo')
  await expect(page.locator('[data-count]')).toHaveText('1 vivienda')
  await page.getByRole('link', { name: /Patio de Sant Jaume/ }).click()
  await page.getByRole('button', { name: 'Ampliar imagen 1' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.goBack()
  await expect(page.locator('[data-count]')).toHaveText('1 vivienda')
})

test('la portada muestra cuatro casas y el carrusel admite teclado', async ({ page }) => {
  await page.goto(base)
  const carousel = page.locator('[data-carousel]')
  await expect(carousel.locator('[data-slide] img')).toHaveCount(4)
  for (const [index, name] of ['Villa de la Cornisa', 'Ático del Molinar', 'Finca del Olivar', 'Mirador de Bendinat'].entries()) {
    await expect(carousel.locator('[data-slide] img').nth(index)).toHaveAttribute('alt', name)
  }
  await expect(carousel.locator('[data-caption]:visible')).toContainText('Villa de la Cornisa')
  await expect(carousel.locator('[data-slide][data-active] img')).toHaveJSProperty('complete', true)
  const next = carousel.getByRole('button', { name: 'Siguiente' })
  await next.focus()
  await page.keyboard.press('Enter')
  await expect(carousel.locator('[data-caption]:visible')).toContainText('Ático del Molinar')
  await carousel.getByRole('button', { name: 'Anterior' }).click()
  await expect(carousel.locator('[data-caption]:visible')).toContainText('Villa de la Cornisa')
  const pause = carousel.getByRole('button', { name: /Pausar|Reanudar/ })
  const initialAction = await pause.textContent()
  await pause.click()
  await expect(pause).not.toHaveText(initialAction!)
  await expect(page.locator('[data-index-row]')).toHaveCount(8)
})

test('la planta responde al foco y el recorrido de luz al teclado', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-06-21T10:00:00Z'))
  await page.goto(detail)
  const plan = page.locator('[data-live-plan]')
  await expect(plan.locator('[data-room-image="b"]')).toHaveAttribute('data-active', '')
  await expect(plan.locator('[data-room]').first()).toHaveCSS('opacity', '1')
  await expect(page.locator('[data-solar] [data-room]').first()).toHaveCSS('opacity', '1')
  await plan.getByRole('button', { name: 'Paso, 8 metros cuadrados' }).focus()
  await expect(plan.locator('[data-room-info]')).toContainText('Paso / 8 m² / Fachada 0°')
  await expect(plan.locator('[data-room-image="b"]')).toHaveAttribute('data-active', '')
  await plan.getByRole('button', { name: /Dormitorio 02/ }).focus()
  await expect(plan.locator('[data-room-info]')).toContainText('Dormitorio 02')
  await expect(plan.locator('[data-room-image][data-active]')).toHaveCount(0)
  const solar = page.locator('[data-solar]')
  const slider = solar.getByRole('slider')
  await expect(slider).toHaveAttribute('aria-valuetext', '10:00')
  await expect(solar.locator('[data-orientation="90"][data-lit]')).toHaveCount(2)
  await slider.focus()
  await page.keyboard.press('End')
  await expect(slider).toHaveAttribute('aria-valuetext', '21:00')
  await expect(solar.locator('[data-orientation="270"][data-lit]')).toHaveCount(2)
})

test('los filtros móviles aplican cambios al confirmar y devuelven el foco', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto(base + 'propiedades/')
  const opener = page.getByRole('button', { name: 'Filtros (0)' })
  await expect(page.getByLabel('Operación')).toBeHidden()
  await opener.click()
  const sheet = page.getByRole('dialog', { name: 'Filtros' })
  await sheet.getByLabel('Operación').selectOption('alquiler')
  await expect(page).not.toHaveURL(/operacion=/)
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await opener.click()
  await expect(sheet.getByLabel('Operación')).toHaveValue('')
  await sheet.getByLabel('Operación').selectOption('alquiler')
  await sheet.getByLabel('Barrio').selectOption('santa-catalina')
  await sheet.getByRole('button', { name: 'Aplicar' }).click()
  await expect(page.getByRole('button', { name: 'Filtros (2)' })).toBeFocused()
  await expect(page.locator('[data-count]')).toHaveText('1 vivienda')
  await page.getByRole('button', { name: 'Filtros (2)' }).click()
  await sheet.getByRole('button', { name: 'Limpiar' }).click()
  await expect(opener).toBeFocused()
  await expect(page).not.toHaveURL(/operacion=|barrio=/)
})

const listing = base + 'propiedades/'
test('la portada recorre el día', async ({ page }) => {
  await page.goto(base)
  const scenes = page.locator('[data-scene]')
  await expect(scenes).toHaveCount(3)
  await expect(page.locator('body')).toHaveAttribute('data-light', 'manana')
  await scenes.last().evaluate(el => el.scrollIntoView())
  await expect(page.locator('body')).toHaveAttribute('data-light', 'tarde')
  await page.locator('[data-index]').evaluate(el => el.scrollIntoView())
  await expect(page.locator('body')).toHaveAttribute('data-light', 'noche')
  await page.locator('.valuation-cta').evaluate(el => el.scrollIntoView())
  await expect(page.locator('body')).toHaveAttribute('data-light', 'manana')
})

test.describe('HTML', () => {
  test.use({ javaScriptEnabled: false })
  test('sin JavaScript se ven las escenas', async ({ page }) => {
    await page.goto(base)
    await expect(page.locator('[data-scene]')).toHaveCount(3)
    await expect(page.locator('[data-scene] .scene-image img')).toHaveCount(3)
    for (const photo of await page.locator('[data-scene] img').all()) {
      await expect(photo).toBeVisible()
      await expect(photo).toHaveCSS('clip-path', 'none')
    }
  })
})

test('el barrio pasa al valorador', async ({ page }) => {
  await page.goto(base)
  await page.locator('form[method=get]').getByLabel('Barrio').selectOption('genova')
  await page.getByRole('button', { name: 'Estimar el precio' }).click()
  await expect(page).toHaveURL(base + 'vender/?barrio=genova')
  await expect(page.getByLabel('Barrio')).toHaveValue('genova')
})

test('la foto une listado y ficha', async ({ page, reducedMotion }) => {
  await page.goto(listing)
  await page.evaluate(() => {
    document.addEventListener('astro:after-swap', () => {
      const photos = [...document.querySelectorAll('[data-shared-photo], [data-shared-target]')]
      const marked = photos.filter(photo => getComputedStyle(photo).viewTransitionName === 'mares-photo')
      document.body.dataset.transitionCount = String(marked.length)
    })
  })
  const expected = reducedMotion === 'reduce' ? '0' : '1'
  await page.locator('[data-shared-photo="patio-de-sant-jaume"]').click()
  await expect(page.locator('[data-shared-target="patio-de-sant-jaume"]')).toBeVisible()
  await expect(page.locator('body')).toHaveAttribute('data-transition-count', expected)
  await expect(page.locator('[data-shared-target]')).toHaveCSS('view-transition-name', 'none')
  await page.goBack()
  await expect(page).toHaveURL(listing)
  await expect(page.locator('[data-results]')).toBeVisible()
  await expect(page.locator('body')).toHaveAttribute('data-transition-count', expected)
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('*')].filter(el => getComputedStyle(el).viewTransitionName === 'mares-photo').length)).toBe(0)
})

test('volver desde un enlace directo no falla', async ({ page }) => {
  const errors: Error[] = []
  page.on('pageerror', error => errors.push(error))
  await page.goto(detail)
  await page.getByRole('navigation').getByText('Propiedades').click()
  await expect(page.locator('[data-results]')).toBeVisible()
  await page.goBack()
  await expect(page.locator('[data-gallery]')).toBeVisible()
  expect(errors).toEqual([])
})

test('nunca hay dos fotos con el mismo nombre', async ({ page }) => {
  const errors: Error[] = []
  page.on('pageerror', error => errors.push(error))
  await page.goto(listing)
  const counts = await page.locator('[data-property] a').evaluateAll(links => links.slice(0, 2).map(link => {
    (link as HTMLElement).click()
    return document.querySelectorAll('[style*="mares-photo"]').length
  }))
  expect(Math.max(...counts)).toBeLessThanOrEqual(1)
  await expect(page.locator('[data-gallery]')).toBeVisible()
  expect(errors).toEqual([])
})

test('la barra no tapa el resumen en escritorio', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(detail)
  const bar = page.locator('[data-visit-bar]')
  await expect(page.locator('.detail-intro')).toBeInViewport()
  await expect(bar).toBeHidden()
  await page.locator('.description').evaluate(el => el.scrollIntoView())
  await expect(bar).toBeInViewport()
  await page.evaluate(() => scrollTo(0, 0))
  await expect(bar).toBeHidden()
})

test('la barra lleva a la visita', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto(detail)
  const bar = page.locator('[data-visit-bar]')
  await expect(bar).toBeInViewport()
  const link = bar.getByText('Pedir visita')
  await expect(link).toHaveAttribute('href', '#visita')
  await link.click()
  await expect(page.locator('#visita')).toBeInViewport()
  await expect(bar).toBeHidden()
  await expect(link).not.toBeFocused()
  await page.locator('footer').scrollIntoViewIfNeeded()
  await expect(bar).toBeHidden()
  await expect(link).not.toBeFocused()
})

test('vender acepta el barrio por URL', async ({ page }) => {
  for (const barrio of ['genova', 'inventado']) {
    await page.goto(base + 'vender/?barrio=' + barrio)
    await expect(page.getByLabel('Barrio')).toHaveValue(barrio === 'genova' ? barrio : '')
  }
})

test('la foto de vender cambia con el barrio', async ({ page }) => {
  await page.goto(base + 'vender/')
  await page.getByLabel('Barrio').selectOption('genova')
  await expect(page.locator('[data-area][data-active]')).toHaveAttribute('data-area', 'genova')
})

test('el atardecer es decorativo y no desborda en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto(base)
  const sunset = page.locator('[data-sunset]')
  await expect(sunset).toBeVisible()
  await expect(sunset).toHaveAttribute('aria-hidden', 'true')
  await sunset.evaluate(el => el.scrollIntoView({ block: 'center' }))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
})
