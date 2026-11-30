import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

test('PWA manifest, icons and service worker are installable', async ({ page, request }) => {
  const manifestResponse = await request.get('/manifest.webmanifest')
  expect(manifestResponse.ok()).toBe(true)
  const manifest = (await manifestResponse.json()) as {
    name: string
    short_name: string
    start_url: string
    display: string
    theme_color: string
    icons: Array<{ sizes: string; type: string; purpose: string }>
  }
  expect(manifest.name).toBe('Ritel POS')
  expect(manifest.short_name).toBe('Ritel POS')
  expect(manifest.start_url).toBe('/s/harapan-pusat')
  expect(manifest.display).toBe('standalone')
  expect(manifest.theme_color).toBe('#3455EB')
  expect(manifest.icons).toContainEqual(expect.objectContaining({ sizes: '192x192', type: 'image/png' }))
  expect(manifest.icons).toContainEqual(expect.objectContaining({ sizes: '512x512', type: 'image/png', purpose: 'maskable' }))

  for (const icon of manifest.icons) {
    const iconUrl = icon.purpose === 'maskable'
      ? `/icons/icon-maskable-${icon.sizes}.png`
      : `/icons/icon-${icon.sizes}.png`
    const iconResponse = await request.get(iconUrl)
    expect(iconResponse.ok(), icon.sizes).toBe(true)
  }

  await page.goto('/s/harapan-pusat')
  await expect(page.getByRole('heading', { name: 'Belanja kebutuhan pokok' })).toBeVisible()
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.webmanifest')
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#3455EB')

  const registration = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready
    return { scope: reg.scope, active: !!reg.active }
  })
  expect(registration.active).toBe(true)
  expect(registration.scope).toBe('http://127.0.0.1:4173/')
})

test('PWA precache serves navigations while offline', async ({ page, context }) => {
  await page.goto('/s/harapan-pusat')
  await expect(page.getByRole('heading', { name: 'Belanja kebutuhan pokok' })).toBeVisible()
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Belanja kebutuhan pokok' })).toBeVisible({ timeout: 10_000 })
})

test('client source keeps PWA copy centralized', () => {
  const copy = readFileSync(resolve(process.cwd(), 'src/copy/common.ts'), 'utf8')
  expect(copy).toContain('updateAvailable')
  const pwa = readFileSync(resolve(process.cwd(), 'src/pwa.ts'), 'utf8')
  expect(pwa).not.toMatch(/Versi baru|Muat Ulang/)
})
