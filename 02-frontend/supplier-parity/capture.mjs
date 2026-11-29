import { chromium } from '../../frontend/node_modules/playwright/index.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const base = process.env.SUPPLIER_BASE ?? 'http://127.0.0.1:4174'
const root = resolve(import.meta.dirname)
const out = resolve(root, 'captures')
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true })
const results = []

async function signIn(page) {
  await page.goto(`${base}/workspace/harapan-pusat/suppliers`)
  await page.getByLabel('Email').fill('ratna@harapan.test')
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await page.getByRole('heading', { name: 'Direktori pemasok' }).waitFor()
  await page.evaluate(() => document.fonts.ready)
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 768, height: 1024 }, { width: 390, height: 844 }, { width: 360, height: 800 }]) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await signIn(page)
  const shots = []
  const capture = async (name) => {
    const path = resolve(out, `${viewport.width}x${viewport.height}-${name}.png`)
    await page.screenshot({ path, animations: 'disabled', fullPage: true })
    const audit = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      unlabeledControls: [...document.querySelectorAll('input,select,textarea')].filter((el) => !el.labels?.length && !el.getAttribute('aria-label')).length,
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    }))
    shots.push({ name, path, ...audit })
  }
  await capture('supplier-directory')
  await page.getByRole('link', { name: /CV Sumber Pangan/ }).first().click()
  await page.getByRole('heading', { name: 'CV Sumber Pangan' }).waitFor()
  await capture('supplier-profile')
  await page.getByRole('link', { name: 'Kembali ke pemasok' }).click()
  await page.getByRole('heading', { name: 'Direktori pemasok' }).waitFor()
  if (await page.getByRole('link', { name: 'Tambah pemasok' }).count()) {
    await page.getByRole('link', { name: 'Tambah pemasok' }).click()
    await page.getByRole('heading', { name: 'Tambah pemasok' }).waitFor()
    await capture('supplier-form')
    await page.getByRole('button', { name: 'Batal' }).click()
    await page.getByRole('heading', { name: 'Direktori pemasok' }).waitFor()
  }
  await page.getByRole('link', { name: 'Penerimaan barang', exact: true }).click()
  await page.getByRole('heading', { name: 'Penerimaan barang' }).waitFor()
  await capture('receiving-list')
  await page.getByRole('link', { name: 'Catat surat jalan' }).click()
  await page.getByRole('heading', { name: 'Surat jalan baru' }).waitFor()
  await capture('receiving-form')
  await page.getByRole('link', { name: 'Penerimaan barang', exact: true }).click()
  await page.getByRole('heading', { name: 'Penerimaan barang' }).waitFor()
  await page.getByRole('link', { name: 'SJ-2026-042' }).click()
  await page.getByRole('heading', { name: 'Penerimaan SJ-2026-042' }).waitFor()
  await capture('receiving-detail')
  await page.getByRole('button', { name: 'Konfirmasi & catat stok' }).click()
  await page.getByRole('status').getByText('Penerimaan ini sudah tercatat. Saldo stok hanya berubah satu kali.').waitFor()
  await capture('receiving-posted')
  await page.getByRole('link', { name: 'Retur & penolakan', exact: true }).click()
  await page.getByRole('heading', { name: 'Riwayat Penolakan Pemasok' }).waitFor()
  await capture('return-history')
  await page.getByRole('link', { name: 'Tinjau penolakan & retur' }).click()
  await page.getByRole('heading', { name: 'Penolakan & Retur Pemasok' }).waitFor()
  await capture('return-locked')
  results.push({ viewport, pageErrors: errors, shots })
  await context.close()
}
await browser.close()
await writeFile(resolve(root, 'capture-results.json'), `${JSON.stringify({ build: 'frontend/dist (mock-preview)', results }, null, 2)}\n`)
const failures = results.flatMap(({ viewport, pageErrors, shots }) => [
  ...pageErrors.map((error) => `${viewport.width}: page error ${error}`),
  ...shots.filter((shot) => shot.overflow || shot.unlabeledControls > 0 || !shot.reducedMotion).map((shot) => `${viewport.width}:${shot.name} ${JSON.stringify(shot)}`),
])
console.log(JSON.stringify({ views: results.length, captures: results.reduce((n, result) => n + result.shots.length, 0), failures }, null, 2))
if (failures.length) process.exitCode = 1
