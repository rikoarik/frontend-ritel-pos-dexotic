import { expect, test } from '@playwright/test'

const visibleCount = (page: import('@playwright/test').Page) => page.evaluate(() => (
  Array.from(document.querySelectorAll<HTMLElement>('.mkt-landing [data-motion-unit], .mkt-landing [data-motion-group] > *, .mkt-landing [data-motion-reveal]'))
    .filter((node) => getComputedStyle(node).visibility === 'hidden' || Number(getComputedStyle(node).opacity) < 0.99).length
))

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`landing reveals every section after scrolling, without console errors (${reducedMotion})`, async ({ page }) => {
    const errors: string[] = []
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
    page.on('pageerror', (error) => errors.push(error.message))
    await page.emulateMedia({ reducedMotion })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Etalase, kasir, dan stok terhubung.')

    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y <= height; y += 500) {
      await page.evaluate((top) => window.scrollTo(0, top), y)
      await page.waitForTimeout(60)
    }
    await expect.poll(() => visibleCount(page), { timeout: 4000 }).toBe(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false)
    expect(errors.filter((text) => !/favicon|manifest|service worker/i.test(text))).toEqual([])
  })
}

test('landing uses travel under motion preference and none under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const distance = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--rp-motion-reveal-distance').trim())
  expect(await distance()).toBe('14px')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(distance).toBe('0px')
})

test('landing menus and FAQ stay operable with rapid repeated activation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const produk = page.getByRole('button', { name: /Produk/ }).first()
  for (let attempt = 0; attempt < 4; attempt += 1) await produk.click()
  await expect(produk).toHaveAttribute('aria-expanded', 'false')
  await produk.click()
  await expect(page.getByRole('group', { name: 'Menu Produk' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('group', { name: 'Menu Produk' })).toHaveCount(0)

  const faq = page.getByRole('button', { name: 'Apakah stok di kasir POS dan toko online langsung tersinkron?' })
  await faq.scrollIntoViewIfNeeded()
  for (let attempt = 0; attempt < 5; attempt += 1) await faq.click()
  await expect(faq).toHaveAttribute('aria-expanded', 'false')
})
