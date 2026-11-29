import { expect, test, type Page } from '@playwright/test'

const workspace = '/workspace/harapan-pusat'

async function signIn(page: Page, destination: string, email = 'budi@harapan.test') {
  await page.goto(destination)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
}

test('product directory, duplicate SKU guard, detail edit, categories, and units policy gates', async ({ page }) => {
  await signIn(page, `${workspace}/products`)
  await expect(page.getByRole('heading', { name: 'Direktori Produk & Katalog SKU' })).toBeVisible()
  await expect(page.getByText('HPP Privat Aktif')).toBeVisible()
  await expect(page.getByText('Menampilkan 8 dari 8 produk')).toBeVisible()

  // Navigate to create product and verify duplicate SKU validation
  await page.getByRole('link', { name: '+ Tambah Produk' }).click()
  await expect(page.getByText(/Produk baru selalu dimulai dari 0 stok/)).toBeVisible()
  await page.getByLabel('Kode SKU').fill('BRS-PND-5KG')
  await page.getByLabel('Nama Produk').fill('Beras Duplikat')
  await page.getByLabel('Harga Jual Reguler (Rp)').fill('72000')
  await page.getByRole('button', { name: 'Simpan Produk' }).click()
  await expect(page.getByRole('alert')).toContainText('sudah terdaftar')

  // Check product detail SKU/unit lock and barcode tab via SPA navigation
  const topNav = page.getByRole('navigation', { name: 'Navigasi produk dan inventori' })
  await topNav.getByRole('link', { name: 'Direktori Produk' }).click()
  await page.getByRole('row', { name: /BRS-PND-5KG/ }).getByRole('link', { name: 'Detail' }).click()
  await expect(page.getByLabel('Kode SKU')).toBeDisabled()
  await expect(page.getByLabel('Satuan Jual Integer')).toBeDisabled()
  await page.getByRole('button', { name: 'Media & Label Barcode' }).click()
  await expect(page.getByText(/8991002100451/)).toBeVisible()

  // Categories delete guard & Units disabled policy toggles
  await topNav.getByRole('link', { name: 'Kategori & Satuan' }).click()
  const activeCatRow = page.getByRole('row', { name: /Beras & Pokok/ })
  await expect(activeCatRow.getByRole('button', { name: 'Hapus' })).toBeDisabled()

  await page.getByRole('link', { name: 'Satuan Jual Integer' }).click()
  await expect(page.getByText('Total seluruh katalog: 8 SKU')).toBeVisible()
  await expect(page.getByRole('switch', { name: /Konversi Satuan Grosir ke Eceran/ })).toBeDisabled()
  await expect(page.getByRole('switch', { name: /Penimbangan Desimal/ })).toBeDisabled()
})

test('inventory balances, guarded adjustment dialog, stocktake conflict review, and low-stock handoff', async ({ page }) => {
  await signIn(page, `${workspace}/inventory`)
  await expect(page.getByText('Tersedia Jual = Fisik Layak − Direservasi Order')).toBeVisible()

  // Open UI-IN-13 guarded adjustment dialog and verify reservation floor guard
  await page.getByRole('button', { name: 'Catat Penyesuaian' }).click()
  const dialog = page.getByRole('dialog', { name: 'Catat Penyesuaian Stok' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('Diblokir oleh Guard Batas Reservasi')
  await expect(dialog.getByRole('button', { name: 'Ajukan Penyesuaian' })).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)

  // Low-stock alerts & FE-07 supplier receiving entry point
  await page.getByRole('link', { name: /Stok Minimum/ }).click()
  await expect(page.getByRole('heading', { name: 'Peringatan Stok Minimum' })).toBeVisible()
  await expect(page.getByText('Gula Pasir Putih 1 kg')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Siapkan Penerimaan Pemasok — Menunggu FE-07' })).toBeDisabled()

  // Stocktake OPN-2026-019 stale-version conflict review via SPA navigation
  await page.getByRole('navigation', { name: 'Navigasi produk dan inventori' }).getByRole('link', { name: 'Opname & Penyesuaian' }).click()
  await page.getByRole('row', { name: /OPN-2026-019/ }).getByRole('link', { name: /Tinjau/ }).click()
  await expect(page.getByText(/Konflik Versi Terdeteksi/)).toBeVisible()
  await expect(page.getByText('Transaksi pemicu perubahan: TRX-081-042')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Setujui & Posting Stok' })).toBeDisabled()
})
