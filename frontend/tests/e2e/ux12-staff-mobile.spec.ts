import { expect, test, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const workspace = '/workspace/harapan-pusat'
const evidence = resolve(process.cwd(), '../02-frontend/ux12-mobile-parity')
mkdirSync(evidence, { recursive: true })

async function signIn(page: Page, route: string, email: string) {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${workspace}/${route}`)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
}

test('operations mobile hub and four-bucket lookup stay scoped and omit purchase cost', async ({ page }) => {
  await signIn(page, 'mobile-hub', 'budi@harapan.test')
  await expect(page.getByRole('heading', { name: 'Hub Tugas Staf' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Cek stok 4 bucket/ })).toHaveAttribute('href', `${workspace}/inventory/lookup`)
  await page.screenshot({ path: resolve(evidence, 'staff-mobile-hub-operations-390.png'), fullPage: true })
  await page.getByRole('link', { name: /Cek stok 4 bucket/ }).click()
  await expect(page.getByRole('heading', { name: 'Pencarian Produk & Cek Stok' })).toBeVisible()
  const rice = page.getByRole('listitem').filter({ hasText: 'Beras Pandan Wangi 5 kg' })
  await expect(rice).toContainText(/Fisik Layak\s*100 sak/)
  await expect(rice).toContainText(/Direservasi\s*3 sak/)
  await expect(rice).toContainText(/Tersedia Jual\s*97 sak/)
  await expect(rice).toContainText(/Rusak \/ Non-Layak\s*2 sak/)
  await expect(page.getByText(/HPP|Harga beli/i)).toHaveCount(0)
  await page.getByRole('searchbox', { name: 'Cari nama produk, SKU, atau barcode' }).fill('8991002100451')
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('listitem')).toContainText('Beras Pandan Wangi 5 kg')
  await page.screenshot({ path: resolve(evidence, 'staff-mobile-stock-lookup-390.png'), fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('cashier mobile hub exposes only its authorized primary tasks and direct stock lookup is denied', async ({ page }) => {
  await signIn(page, 'mobile-hub', 'andi@harapan.test')
  await expect(page.getByRole('heading', { name: 'Hub Tugas Staf' })).toBeVisible()
  await expect(page.getByText(/Kasir hanya membuka Terminal Shift, Pickup, dan Cek Stok Tersedia/i)).toBeVisible()
  await expect(page.getByRole('link', { name: /Laporan/ })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /Cek stok 4 bucket/ })).toHaveCount(0)
  const deniedPage = await page.context().newPage()
  await signIn(deniedPage, 'inventory/lookup', 'andi@harapan.test')
  await expect(deniedPage.getByText(/Akses dibatasi|tidak memiliki akses/i)).toBeVisible()
  await expect(deniedPage.getByText('Fisik Layak')).toHaveCount(0)
})
