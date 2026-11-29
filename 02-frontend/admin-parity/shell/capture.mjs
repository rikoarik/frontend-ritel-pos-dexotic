import { chromium } from '../../../frontend/node_modules/playwright/index.mjs'

const phase = process.argv[2]
if (!['before', 'after'].includes(phase)) throw new Error('Expected before or after')
const browser = await chromium.launch({ headless: true })
const base = 'http://127.0.0.1:4179'
const target = new URL(`./${phase}/`, import.meta.url).pathname
const cases = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'compact', width: 1280, height: 800 },
  { name: 'tablet-landscape', width: 1024, height: 768 },
  { name: 'tablet-portrait', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'mobile-small', width: 360, height: 800 },
]
for (const { name, width, height } of cases) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(`${base}/workspace/harapan-pusat/overview`)
  await page.getByLabel('Email').fill('ratna@harapan.test')
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await page.getByRole('heading', { name: /Ringkasan Toko Harapan Pusat/ }).waitFor()
  await page.screenshot({ path: `${target}${name}-overview.png` })
  if (name === 'desktop' || name === 'compact' || name === 'tablet-landscape' || name === 'tablet-portrait' || name === 'mobile') {
    const switcher = page.getByRole('button', { name: 'Pindah gerai' })
    if (await switcher.isVisible()) {
      await switcher.click()
      await page.screenshot({ path: `${target}${name}-switcher.png` })
      await page.keyboard.press('Escape')
    }
  }
  if (name === 'desktop' || name === 'mobile') {
    await page.getByLabel('Akun Ratna Sari').click()
    await page.screenshot({ path: `${target}${name}-account.png` })
    await page.keyboard.press('Escape')
    await page.getByRole('link', { name: 'Notifikasi operasional' }).click()
    await page.getByRole('heading', { name: 'Notifikasi Operasional' }).waitFor()
    await page.screenshot({ path: `${target}${name}-notifications.png` })
    if (name === 'mobile') {
      await page.getByRole('button', { name: 'Buka navigasi' }).click()
      await page.screenshot({ path: `${target}${name}-drawer.png` })
    }
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  console.log(JSON.stringify({ phase, name, width, height, errors, overflow }))
  await page.close()
}
await browser.close()
