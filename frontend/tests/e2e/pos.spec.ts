import { expect, test, type Page } from '@playwright/test'

const workspace = '/workspace/harapan-pusat'

async function signInCashier(page: Page, destination: string) {
  await page.goto(destination)
  await page.getByLabel('Email').fill('andi@harapan.test')
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
}

test('cashier completes barcode direct sale with member lookup and safe archive reprint', async ({ page }) => {
  await signInCashier(page, `${workspace}/pos`)

  await expect(page.getByText('Shift #SHF-081')).toBeVisible()
  await expect(page.getByText('Habis Jual · 2 Direservasi')).toBeVisible()
  await expect(page.getByRole('button', { name: /Gula Pasir Putih 1 kg/i })).toBeDisabled()

  const search = page.getByLabel('Cari nama produk, SKU, atau pindai barcode EAN-13')
  await search.fill('8991002100451')
  await search.press('Enter')
  await expect(page.getByText('Dipindai: Beras Pandan Wangi 5 kg (+1 ke keranjang).')).toBeVisible()

  await page.getByRole('button', { name: 'Tautkan Pelanggan' }).click()
  const customerDialog = page.getByRole('dialog', { name: 'Tautkan Pelanggan & Anggota' })
  await customerDialog.getByRole('searchbox').fill('KSU-ANG-0041')
  await customerDialog.getByRole('button', { name: 'Pilih' }).click()

  await page.getByRole('button', { name: 'Bayar Tunai' }).click()
  const payDialog = page.getByRole('dialog', { name: 'Pembayaran Tunai & Kembalian' })
  await payDialog.getByRole('button', { name: 'Rp 110.000' }).click()
  await payDialog.getByRole('button', { name: 'Selesaikan Pembayaran' }).click()

  await expect(page.getByRole('heading', { name: 'Transaksi Berhasil' })).toBeVisible()
  await expect(page.getByText('TRX-081-043')).toBeVisible()

  await page.getByRole('link', { name: 'Lihat Arsip Struk' }).click()
  await expect(page.getByText('SALINAN ARSIP · BUKAN PENJUALAN BARU')).toBeVisible()
})

test('cashier resolves hold draft stock conflict and recovers from simulated network drop', async ({ page }) => {
  await signInCashier(page, `${workspace}/pos`)

  await page.getByRole('button', { name: 'Draf (3)' }).click()
  const draftsDialog = page.getByRole('dialog', { name: 'Draf Ditangguhkan' })
  await draftsDialog.getByRole('button', { name: 'Lanjutkan' }).nth(1).click()

  await expect(page.getByText('Penyesuaian Stok Diperlukan')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Bayar Tunai' })).toBeDisabled()

  await page.getByRole('button', { name: 'Sesuaikan ke 3' }).click()
  await expect(page.getByRole('button', { name: 'Bayar Tunai' })).toBeEnabled()

  await page.getByRole('button', { name: 'Bayar Tunai' }).click()
  const payDialog = page.getByRole('dialog', { name: 'Pembayaran Tunai & Kembalian' })
  await payDialog.getByLabel('Simulasi gangguan koneksi saat konfirmasi').check()
  await payDialog.getByRole('button', { name: 'Selesaikan Pembayaran' }).click()

  const recovery = page.getByRole('dialog', { name: 'Status Pembayaran Belum Pasti' })
  await expect(recovery.getByRole('button', { name: 'Bayar Ulang (Terkunci)' })).toBeDisabled()
  await recovery.getByRole('button', { name: 'Cek Status Transaksi' }).click()

  await expect(page.getByRole('heading', { name: 'Transaksi Berhasil' })).toBeVisible()
})

test('cashier settles pickup AMB-4821 and respects policy locks on return and shift close', async ({ page }) => {
  await signInCashier(page, `${workspace}/pos/pickup`)

  const lookupInput = page.getByLabel('Kode ambil atau nomor pesanan')
  await lookupInput.fill('AMB-9910')
  await page.getByRole('button', { name: 'Cari Kode' }).click()
  await expect(page.getByText(/tidak ditemukan di gerai ini/)).toBeVisible()

  await lookupInput.fill('AMB-4821')
  await page.getByRole('button', { name: 'Cari Kode' }).click()
  await expect(page.getByText(/ORD-2026-0211/)).toBeVisible()

  await page.getByLabel('Kode ambil dan identitas pembeli telah dicocokkan.').check()
  await page.getByLabel('Fisik seluruh barang di loker telah diperiksa bersama pembeli.').check()
  await page.getByRole('button', { name: 'Rp 110.000' }).click()
  await page.getByRole('button', { name: 'Serah & Selesaikan Pembayaran' }).click()

  await expect(page.getByRole('heading', { name: 'Transaksi Berhasil' })).toBeVisible()

  await page.getByRole('link', { name: 'Riwayat', exact: true }).click()
  await page.getByRole('row', { name: /TRX-081-039/ }).getByRole('link').first().click()
  await page.getByRole('link', { name: 'Ajukan Retur' }).click()
  await expect(page.getByRole('button', { name: 'Setujui & Proses Dana' })).toBeDisabled()

  await page.getByRole('link', { name: 'Ringkasan Shift' }).click()
  await expect(page.getByRole('button', { name: 'Tutup Shift' })).toBeDisabled()
})

test('mobile 390x844 POS terminal has no horizontal overflow and opens cart drawer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await signInCashier(page, `${workspace}/pos`)

  await expect(page.getByText('Shift #SHF-081')).toBeVisible()
  await page.getByRole('button', { name: /Beras Pandan Wangi 5 kg/i }).click()
  await page.getByRole('button', { name: 'Keranjang' }).click()
  await expect(page.getByRole('dialog', { name: 'Keranjang Penjualan' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})
