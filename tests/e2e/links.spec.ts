import { expect, test } from '@playwright/test'
import { crawlSite, siteRoot } from './site-crawl'

test('every same-site link and image returns 200', async ({ page, baseURL }) => {
  test.setTimeout(60_000)
  await crawlSite(page, baseURL!, { checkImages: true })
})

test('the catalogue links to Encargo only from its header menu', async ({ page }) => {
  await page.goto(siteRoot)
  const links = page.locator(`a[href="${siteRoot}encargo/"]`)
  await expect(links).toHaveCount(1)
  await expect(page.getByRole('navigation', { name: 'Menú del catálogo' })
    .getByRole('link', { name: 'Encargo', exact: true })).toHaveAttribute('href', siteRoot + 'encargo/')
})

test('the bookshop links to 48 distinct detail pages', async ({ page }) => {
  await page.goto(siteRoot + 'llibres-coloms/')
  const urls = await page.locator('.grid a').evaluateAll(links => links.map(a => a.getAttribute('href')))
  expect(new Set(urls).size).toBe(48)
  expect(urls.every(path => path?.startsWith(siteRoot + 'llibres-coloms/libro/'))).toBe(true)
})
