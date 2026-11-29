// Evidence only: records real browser interactions; never changes app timing or accepts screenshot baselines.
import { chromium } from '@playwright/test'
import { mkdir, writeFile, rename } from 'node:fs/promises'
import { resolve } from 'node:path'

const [baseURL = 'http://127.0.0.1:4176', directory = '../../02-frontend/motion-evidence'] = process.argv.slice(2)
const output = resolve(directory)
await mkdir(output, { recursive: true })
const browser = await chromium.launch()
const results = []
try {
  for (const [size, viewport] of Object.entries({ desktop: { width: 1440, height: 900 }, tablet: { width: 820, height: 900 }, mobile: { width: 390, height: 844 } })) {
    for (const preference of ['no-preference', 'reduce']) {
      const name = `${size}-${preference}`
      const context = await browser.newContext({ viewport, reducedMotion: preference, recordVideo: { dir: output, size: viewport } })
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
      await page.goto(`${baseURL}/workspace/harapan-pusat/pos`)
      await page.getByLabel('Email').fill('andi@harapan.test')
      await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
      await page.getByRole('button', { name: 'Masuk', exact: true }).click()
      await page.getByRole('heading', { name: 'Terminal Kasir Penjualan Langsung', exact: true }).waitFor({ state: 'attached' })
      await page.evaluate(() => document.fonts.ready)
      if (size === 'desktop') {
        const toggle = page.getByRole('button', { name: 'Ciutkan atau perluas navigasi' })
        await toggle.click()
        await page.waitForTimeout(350)
        await toggle.click()
        await page.waitForTimeout(350)
      } else {
        await page.getByRole('button', { name: 'Buka navigasi' }).click()
        await page.waitForTimeout(350)
        await page.keyboard.press('Tab')
        await page.keyboard.press('Escape')
        await page.waitForTimeout(350)
      }
      const product = page.getByRole('button', { name: /Beras Pandan Wangi 5 kg/i })
      await product.hover()
      await page.waitForTimeout(300)
      await product.click({ clickCount: 3, delay: 40 })
      if (size !== 'desktop') await page.getByRole('button', { name: 'Keranjang', exact: true }).click()
      await page.waitForTimeout(350)
      const customer = page.getByRole('button', { name: 'Tautkan Pelanggan', exact: true })
      await customer.click()
      await page.waitForTimeout(350)
      const drawer = page.getByRole('dialog', { name: 'Tautkan Pelanggan & Anggota' })
      await drawer.getByRole('searchbox').fill('tidak-ada-pelanggan')
      await page.waitForTimeout(350)
      await page.keyboard.press('Escape')
      await page.waitForTimeout(350)
      // Customer dismissal can return to the terminal; reopen its existing cart on narrow layouts.
      if (!(await page.getByRole('button', { name: 'Bayar Tunai', exact: true }).isVisible())) {
        await page.getByRole('button', { name: 'Keranjang', exact: true }).click()
      }
      await page.getByRole('button', { name: 'Bayar Tunai', exact: true }).click()
      await page.waitForTimeout(350)
      const payment = page.getByRole('dialog', { name: 'Pembayaran Tunai & Kembalian' })
      await payment.getByLabel('Simulasi gangguan koneksi saat konfirmasi').check()
      await payment.getByRole('button', { name: 'Selesaikan Pembayaran' }).click()
      const recovery = page.getByRole('dialog', { name: 'Status Pembayaran Belum Pasti' })
      await recovery.waitFor()
      await page.waitForTimeout(650)
      await page.keyboard.press('Escape')
      if (!(await recovery.isVisible())) throw new Error('Uncertain payment was dismissed')
      await recovery.getByRole('button', { name: 'Cek Status Transaksi' }).click()
      await page.getByRole('heading', { name: 'Transaksi Berhasil' }).waitFor()
      await page.waitForTimeout(650)
      await page.screenshot({ path: resolve(output, `${name}-success.png`), animations: 'disabled' })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
      const motion = await page.evaluate(() => ({ reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, duration: getComputedStyle(document.documentElement).getPropertyValue('--rp-motion-enter').trim() }))
      const video = page.video()
      await context.close()
      await rename(await video.path(), resolve(output, `${name}.webm`))
      results.push({ name, viewport, motion, errors, overflow, video: `${name}.webm` })
    }
  }
} finally { await browser.close() }
await writeFile(resolve(output, 'recording-results.json'), JSON.stringify(results, null, 2))
console.log(JSON.stringify(results, null, 2))
if (results.some(result => result.errors.length || result.overflow)) process.exitCode = 1
