import { expect, test, type Page } from '@playwright/test'

async function signIn(page: Page, path: string, email = 'budi@harapan.test') {
  await page.goto(path)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
}

test('Orders queue filters by pickup code, resets, and enforces unpaid integrity banner', async ({ page }) => {
  await signIn(page, '/workspace/harapan-pusat/orders')
  await expect(page.getByRole('heading', { name: 'Antrean Pesanan Online' })).toBeVisible()
  await expect(page.getByText(/pesanan belum lunas.*masih mereservasi stok/)).toBeVisible()

  const search = page.getByRole('searchbox')
  await search.fill('AMB-4821')
  await expect(page.getByRole('link', { name: 'ORD-2026-0211', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'ORD-2026-0214', exact: true })).toHaveCount(0)

  await page.getByRole('button', { name: 'Reset Filter' }).click()
  await expect(page.getByRole('link', { name: 'ORD-2026-0214', exact: true })).toBeVisible()
})

test('Orders preparation enforces shortage guard on ORD-2026-0213 and transitions to READY', async ({ page }) => {
  await signIn(page, '/workspace/harapan-pusat/orders/ORD-2026-0213/prepare')
  await expect(page.getByRole('heading', { name: 'Siapkan Pesanan ORD-2026-0213' })).toBeVisible()
  await expect(page.getByText('Kekurangan Stok Rak Terdeteksi')).toBeVisible()

  const markReady = page.getByRole('button', { name: 'Tandai Siap Diambil' })
  await expect(markReady).toBeDisabled()

  await page.getByRole('button', { name: 'Verifikasi Ulang Rak (Stok Tersedia)' }).click()
  await expect(markReady).toBeEnabled()
  await markReady.click()

  const dialog = page.getByRole('dialog', { name: 'Konfirmasi Pesanan Siap Diambil' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('combobox', { name: 'Pilih lokasi rak / loker serah terima' }).click()
  await dialog.getByRole('option', { name: 'Loker A-02' }).click()
  await dialog.getByRole('button', { name: 'Konfirmasi Siap Diambil' }).click()

  await expect(page.getByRole('heading', { name: 'Pesanan ORD-2026-0213' })).toBeVisible()
  await expect(page.getByText('Loker A-02').first()).toBeVisible()
  await expect(page.getByText('Belum Lunas').first()).toBeVisible()
})

test('Orders NEW cancellation dialog releases reservation once and EXPIRED locks policy switch', async ({ page }) => {
  await signIn(page, '/workspace/harapan-pusat/orders/ORD-2026-0214')
  await page.getByRole('button', { name: 'Batalkan Pesanan' }).click()
  const dialog = page.getByRole('dialog', { name: 'Batalkan Pesanan Online' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText('Dampak finansial: Rp 0 (pesanan belum lunas)')).toBeVisible()
  await dialog.getByRole('button', { name: 'Konfirmasi Pembatalan' }).click()
  await expect(page.getByText('Pesanan Dibatalkan · Reservasi Dilepas 1×')).toBeVisible()

  await page.getByRole('link', { name: 'Pesanan Online' }).first().click()
  await page.getByRole('link', { name: 'ORD-2026-0209', exact: true }).click()
  await expect(page.getByText('Lewat Batas Ambil · Menunggu Tinjauan Manual')).toBeVisible()
  await expect(page.getByText('Usulan Kebijakan')).toBeVisible()
  const policySwitch = page.getByRole('switch', { name: 'Lepas reservasi stok otomatis saat pesanan melewati batas ambil' })
  await expect(policySwitch).toBeDisabled()
})

test('Orders mobile layout stays within 390px viewport bounds', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await signIn(page, '/workspace/harapan-pusat/orders')
  await expect(page.getByRole('heading', { name: 'Antrean Pesanan Online' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  await page.getByRole('link', { name: 'ORD-2026-0213', exact: true }).click()
  await page.getByRole('link', { name: 'Lanjutkan Persiapan' }).click()
  await expect(page.getByRole('heading', { name: 'Siapkan Pesanan ORD-2026-0213' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})
