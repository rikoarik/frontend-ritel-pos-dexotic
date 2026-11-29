import { chromium } from '../../frontend/node_modules/playwright/index.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const base = process.env.FE08_BASE ?? 'http://127.0.0.1:4184'
const root = path.resolve(import.meta.dirname)
const output = path.join(root, 'captures')
const viewports = [
  { name: 'desktop-1440x900', width: 1440, height: 900 },
  { name: 'tablet-1024x768', width: 1024, height: 768 },
  { name: 'tablet-768x1024', width: 768, height: 1024 },
  { name: 'mobile-390x844', width: 390, height: 844 },
  { name: 'mobile-360x800', width: 360, height: 800 },
]
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ reducedMotion: 'reduce' })
const results = []
await mkdir(output, { recursive: true })

async function capture(label) {
  const screenshot = `${label}.png`
  const errors = []
  const onError = (error) => errors.push(error.message)
  page.on('pageerror', onError)
  await page.screenshot({ path: path.join(output, screenshot), fullPage: true })
  const state = await page.evaluate(() => ({
    width: innerWidth,
    height: innerHeight,
    documentWidth: document.documentElement.scrollWidth,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    unlabeledControls: [...document.querySelectorAll('input:not([type="hidden"]), textarea, select')]
      .filter((element) => !element.getAttribute('aria-label') && !element.getAttribute('aria-labelledby') && !element.labels?.length)
      .map((element) => `${element.tagName.toLowerCase()}[type=${element.getAttribute('type') ?? 'text'}]`),
    unnamedActions: [...document.querySelectorAll('button, a[href], [role="button"]')]
      .filter((element) => !element.getAttribute('aria-label') && !element.getAttribute('aria-labelledby') && !element.textContent?.trim())
      .map((element) => element.tagName.toLowerCase()),
    heading: document.querySelector('h1')?.textContent?.trim() ?? null,
  }))
  page.off('pageerror', onError)
  results.push({ screenshot, ...state, errors })
}

await page.goto(`${base}/workspace/harapan-pusat/reports`)
await page.getByLabel('Email').fill('ratna@harapan.test')
await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
await page.getByRole('button', { name: 'Masuk', exact: true }).click()
await page.getByRole('heading', { name: 'Ringkasan Laporan' }).waitFor()

for (const viewport of viewports) {
  await page.setViewportSize({ width: viewport.width, height: viewport.height })
  const suffix = viewport.name
  await capture(`reports-overview-${suffix}`)
  await page.locator('.report-navigation').getByRole('link', { name: 'Penjualan', exact: true }).click()
  await page.getByRole('heading', { name: 'Laporan Penjualan', level: 1 }).waitFor()
  await page.getByRole('button', { name: 'Lihat rincian TRX-081-042' }).click()
  await capture(`reports-sales-detail-${suffix}`)
  await page.getByRole('button', { name: 'Tutup rincian transaksi' }).click()
  await page.locator('.report-navigation').getByRole('link', { name: 'Tren penjualan', exact: true }).click()
  await page.getByRole('heading', { name: 'Tren Penjualan', level: 1 }).waitFor()
  await capture(`reports-trends-${suffix}`)
  const mainNavigation = page.getByRole('navigation', { name: 'Navigasi utama' })
  const settingsLink = mainNavigation.getByRole('link', { name: 'Pengaturan' })
  if (await settingsLink.isVisible()) await settingsLink.click()
  else {
    await page.getByRole('button', { name: 'Buka navigasi' }).click()
    await page.getByRole('dialog', { name: 'Navigasi utama' }).getByRole('link', { name: 'Pengaturan' }).click()
  }
  await page.getByRole('heading', { name: 'Profil, Jam & Publikasi Gerai', level: 1 }).waitFor()
  await page.getByRole('navigation', { name: 'Pengaturan gerai' }).getByRole('link', { name: 'Pusat Pengaturan' }).click()
  await page.getByRole('heading', { name: 'Pengaturan Gerai', level: 1 }).waitFor()
  await capture(`settings-index-${suffix}`)
  await page.getByRole('link', { name: /Pickup & inventori/ }).click()
  await page.getByRole('heading', { name: 'Pickup & Inventori', level: 1 }).waitFor()
  await capture(`settings-policies-${suffix}`)
  const settingsMainLink = page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: 'Pengaturan' })
  if (await settingsMainLink.isVisible()) await settingsMainLink.click()
  else {
    await page.getByRole('button', { name: 'Buka navigasi' }).click()
    await page.getByRole('dialog', { name: 'Navigasi utama' }).getByRole('link', { name: 'Pengaturan' }).click()
  }
  await page.getByRole('heading', { name: 'Profil, Jam & Publikasi Gerai', level: 1 }).waitFor()
  await page.getByRole('navigation', { name: 'Pengaturan gerai' }).getByRole('link', { name: 'Pusat Pengaturan' }).click()
  await page.getByRole('heading', { name: 'Pengaturan Gerai', level: 1 }).waitFor()
  const auditLink = page.getByRole('link', { name: /Audit aktivitas/ })
  if (await auditLink.isVisible()) await auditLink.click()
  else {
    await page.getByRole('button', { name: 'Buka navigasi' }).click()
    await page.getByRole('dialog', { name: 'Navigasi utama' }).getByRole('link', { name: 'Pengaturan' }).click()
    await page.getByRole('link', { name: /Audit aktivitas/ }).click()
  }
  await page.getByRole('heading', { name: 'Audit Aktivitas Organisasi', level: 1 }).waitFor()
  await capture(`settings-audit-${suffix}`)
  if (viewport !== viewports.at(-1)) {
    const reportsMainLink = page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: 'Laporan' })
    if (await reportsMainLink.isVisible()) await reportsMainLink.click()
    else {
      await page.getByRole('button', { name: 'Buka navigasi' }).click()
      await page.getByRole('dialog', { name: 'Navigasi utama' }).getByRole('link', { name: 'Laporan' }).click()
    }
    await page.getByRole('heading', { name: 'Ringkasan Laporan', level: 1 }).waitFor()
  }
}

await writeFile(path.join(output, 'results.json'), `${JSON.stringify(results, null, 2)}\n`)
await browser.close()
const failures = results.filter(({ overflow, errors, unlabeledControls, unnamedActions }) => overflow || errors.length || unlabeledControls.length || unnamedActions.length)
console.log(JSON.stringify({ captures: results.length, failures: failures.length, output }, null, 2))
if (failures.length) process.exitCode = 1
