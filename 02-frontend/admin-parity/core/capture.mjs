import { chromium } from '../../../frontend/node_modules/playwright-core/index.mjs'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const phase = process.argv[2]
if (!['before', 'after'].includes(phase)) throw new Error('Specify before or after')
const root = resolve(import.meta.dirname, phase)
await mkdir(root, { recursive: true })
const browser = await chromium.launch({ headless: true })
const errors = []
for (const [name, route, width, height] of [
  ['dashboard-desktop', 'overview', 1440, 900],
  ['dashboard-mobile', 'overview', 390, 844],
  ['store-desktop', 'settings/store', 1440, 900],
  ['store-mobile', 'settings/store', 390, 844],
  ['organization-desktop', 'settings/organization', 1440, 900],
  ['activity-desktop', 'settings/activity', 1440, 900],
  ['dashboard-rail', 'overview', 1280, 800],
  ['store-tablet', 'settings/store', 768, 1024],
]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
  page.on('pageerror', error => errors.push(`${name}: ${error.message}`))
  await page.goto(`http://127.0.0.1:4187/workspace/harapan-pusat/${route}`)
  await page.getByLabel('Email').fill('ratna@harapan.test')
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await page.getByRole('heading', { level: 1 }).waitFor()
  await page.screenshot({ path: resolve(root, `${name}.png`) })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  console.log(`${name}: ${width}x${height} overflow=${overflow}`)
  await page.close()
}
await browser.close()
if (errors.length) throw new Error(errors.join('\n'))
