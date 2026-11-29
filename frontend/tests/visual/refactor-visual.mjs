// Run against a built mock-preview server: node tests/visual/refactor-visual.mjs <capture|compare> <baseURL> <artifactDir>
import { chromium } from '@playwright/test'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const [mode = 'capture', baseURL = 'http://127.0.0.1:4174', output = '/tmp/ritel-refactor-visual'] = process.argv.slice(2)
if (!['capture', 'compare'].includes(mode)) throw new Error('Expected capture or compare')
const cases = [
  ['platform', '/platform', 'bagus@platform.test'],
  ['admin', '/workspace/harapan-pusat/overview', 'ratna@harapan.test'],
  ['crm', '/workspace/harapan-pusat/customers', 'dewi@harapan.test'],
  ['pos', '/workspace/harapan-pusat/pos', 'andi@harapan.test'],
  ['pickup', '/workspace/harapan-pusat/pos/pickup', 'andi@harapan.test'],
  ['orders', '/workspace/harapan-pusat/orders', 'budi@harapan.test'],
  ['inventory', '/workspace/harapan-pusat/inventory', 'budi@harapan.test'],
  ['product-form', '/workspace/harapan-pusat/products/new', 'budi@harapan.test'],
  ['order-prepare', '/workspace/harapan-pusat/orders/ORD-2026-0213/prepare', 'budi@harapan.test'],
  ['receipt', '/workspace/harapan-pusat/pos/sales/TRX-081-039', 'andi@harapan.test'],
  ['shift', '/workspace/harapan-pusat/pos/shift', 'andi@harapan.test'],
  ['customer-dialog', '/workspace/harapan-pusat/pos', 'andi@harapan.test', 'Tautkan Pelanggan'],
  ['team-dialog', '/workspace/harapan-pusat/settings/team', 'ratna@harapan.test', 'Undang Staf'],
]
const viewports = { desktop: { width: 1440, height: 900 }, tablet: { width: 820, height: 900 }, mobile: { width: 390, height: 844 } }
await mkdir(output, { recursive: true })
const browser = await chromium.launch()
const results = []
try {
  for (const [size, viewport] of Object.entries(viewports)) {
    for (const [name, route, email, dialogButton] of cases) {
      const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' })
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.goto(`${baseURL}${route}`)
      await page.getByLabel('Email').fill(email)
      await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
      await page.getByRole('button', { name: 'Masuk', exact: true }).click()
      await page.waitForURL(`**${route}`)
      await page.locator('h1').first().waitFor()
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(200)
      if (dialogButton) {
        if (dialogButton === 'Tautkan Pelanggan' && !(await page.getByRole('button', { name: dialogButton, exact: true }).isVisible())) {
          await page.getByRole('button', { name: 'Keranjang', exact: true }).click()
        }
        await page.getByRole('button', { name: dialogButton, exact: true }).click()
        await page.getByRole('dialog').waitFor()
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
      const file = `${size}-${name}.png`
      const image = await page.screenshot({ fullPage: true, animations: 'disabled' })
      let changedPixels = 0
      if (mode === 'capture') await writeFile(resolve(output, file), image)
      else {
        const baseline = await readFile(resolve(output, file))
        await writeFile(resolve(output, `after-${file}`), image)
        changedPixels = await page.evaluate(async ([before, after]) => {
          const load = async b64 => { const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode(); return img }
          const [a, b] = await Promise.all([load(before), load(after)])
          if (a.width !== b.width || a.height !== b.height) return -1
          const canvas = document.createElement('canvas'); canvas.width = a.width; canvas.height = a.height
          const ctx = canvas.getContext('2d'); ctx.drawImage(a, 0, 0)
          const first = ctx.getImageData(0, 0, a.width, a.height).data
          ctx.clearRect(0, 0, a.width, a.height); ctx.drawImage(b, 0, 0)
          const second = ctx.getImageData(0, 0, a.width, a.height).data
          let changed = 0
          for (let i = 0; i < first.length; i += 4) if (first[i] !== second[i] || first[i + 1] !== second[i + 1] || first[i + 2] !== second[i + 2] || first[i + 3] !== second[i + 3]) changed++
          return changed
        }, [baseline.toString('base64'), image.toString('base64')])
      }
      results.push({ size, name, route, overflow, errors, changedPixels })
      await context.close()
    }
  }
} finally { await browser.close() }
await writeFile(resolve(output, `${mode}-results.json`), JSON.stringify(results, null, 2))
console.log(JSON.stringify(results, null, 2))
if (results.some(result => result.errors.length || result.overflow || result.changedPixels)) process.exitCode = 1
