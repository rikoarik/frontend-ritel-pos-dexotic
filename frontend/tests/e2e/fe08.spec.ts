import { expect, test, type Page } from '@playwright/test'

const workspace = '/workspace/harapan-pusat'

async function signIn(page: Page, route: string, email = 'ratna@harapan.test') {
  await page.goto(`${workspace}/${route}`)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
}

test('reports preserve paid snapshot, date window behavior, and disabled export', async ({ page }) => {
  await signIn(page, 'reports')
  await expect(page.getByRole('heading', { name: 'Ringkasan Laporan' })).toBeVisible()
  await expect(page.getByText('Rp 4.825.000', { exact: true }).first()).toBeVisible()
  await expect(page.getByText(/Rp 542\.000/).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ekspor laporan' })).toBeDisabled()

  const from = page.getByLabel('Dari tanggal')
  const to = page.getByLabel('Sampai tanggal')
  await from.fill('2026-11-20')
  await to.fill('2026-11-20')
  await page.getByRole('button', { name: 'Terapkan filter' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Rentang ini belum memiliki data laporan pada fixture.' })).toBeVisible()
  await expect(page.getByText('Rp 4.825.000', { exact: true })).toHaveCount(0)
  await from.fill('2026-11-27')
  await to.fill('2026-11-27')
  await page.getByRole('button', { name: 'Terapkan filter' }).click()
  await expect(page.getByText('Rp 4.825.000', { exact: true }).first()).toBeVisible()
})

test('sales transaction drawer is read-only and restores focus', async ({ page }) => {
  await signIn(page, 'reports/sales')
  const open = page.getByRole('button', { name: 'Lihat rincian TRX-081-042' })
  await open.click()
  const drawer = page.getByRole('dialog', { name: 'Rincian transaksi (baca saja)' })
  await expect(drawer).toContainText('Toko Harapan Pusat')
  await expect(drawer).toContainText('Andi Wijaya')
  await expect(drawer).toContainText('SHF-081')
  await expect(drawer).toContainText('Rp 72.000')
  await expect(drawer).toContainText('-1 sak')
  await expect(drawer.getByRole('button', { name: /ubah|refund|retur/i })).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(drawer).toHaveCount(0)
  await expect(open).toBeFocused()
})

test('settings retain locked policy controls, and audit remains limited to seeded read-only events', async ({ page }) => {
  await signIn(page, 'settings')
  await expect(page.getByRole('heading', { name: 'Pengaturan Gerai' })).toBeVisible()
  await page.getByRole('link', { name: /Pickup & inventori/ }).click()
  for (const label of ['Ambil di gerai', 'Barang tambahan dipisah dari pesanan awal', 'Kuantitas barang menggunakan bilangan bulat', 'Kedaluwarsa otomatis', 'Pembatalan setelah pesanan disiapkan']) {
    await expect(page.getByRole('switch', { name: label })).toBeDisabled()
  }
  await page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: 'Pengaturan' }).click()
  await page.getByRole('navigation', { name: 'Pengaturan gerai' }).getByRole('link', { name: 'Pusat Pengaturan' }).click()
  await page.getByRole('link', { name: /Audit aktivitas/ }).click()
  await expect(page.getByRole('heading', { name: 'Audit Aktivitas Organisasi' })).toBeVisible()
  await expect(page.getByText('Menampilkan 3 dari 3 aktivitas')).toBeVisible()
  await expect(page.getByText('Log ini hanya menampilkan aktivitas yang tersedia dalam fixture mock. Detail audit tambahan tidak dibuat.')).toBeVisible()
  await page.getByLabel('Dari tanggal').fill('2026-11-28')
  await expect(page.getByText('Tidak ada aktivitas yang sesuai dengan filter.')).toBeVisible()
  await page.getByRole('button', { name: 'Atur Ulang Filter' }).click()
  await expect(page.getByText('Menampilkan 3 dari 3 aktivitas')).toBeVisible()
  await page.getByRole('link', { name: /Shift kasir dibuka/ }).click()
  await expect(page.getByRole('heading', { name: 'Detail Aktivitas' })).toBeVisible()
  await expect(page.getByText('shift-081')).toBeVisible()
  await expect(page.getByRole('button', { name: /hapus|edit|ubah/i })).toHaveCount(0)
})

test('audit actor, action, search, date filters, and reset operate on the three seeded events', async ({ page }) => {
  await signIn(page, 'audit')
  const rows = page.getByRole('row')
  await expect(page.getByText('Menampilkan 3 dari 3 aktivitas')).toBeVisible()

  await page.getByLabel('Filter pelaku').click()
  await page.getByRole('option', { name: 'Budi Santoso' }).click()
  await expect(rows).toHaveCount(2)
  await expect(rows.filter({ hasText: 'OPN-2026-019' })).toHaveCount(1)

  await page.getByLabel('Filter tindakan').click()
  await page.getByRole('option', { name: 'Shift Kas' }).click()
  await expect(page.getByText('Tidak ada aktivitas yang sesuai dengan filter.')).toBeVisible()
  await page.getByLabel('Filter pelaku').click()
  await page.getByRole('option', { name: 'Filter pelaku: Semua' }).click()
  await page.getByLabel('Filter tindakan').click()
  await page.getByRole('option', { name: 'Filter tindakan: Semua' }).click()
  await expect(rows.filter({ hasText: 'SHF-081' })).toHaveCount(1)

  await page.getByLabel('Cari pelaku, tindakan, atau ringkasan…').fill('Dewi')
  await expect(rows.filter({ hasText: 'Pengajuan anggota diterima' })).toHaveCount(1)
  await expect(rows.filter({ hasText: 'SHF-081' })).toHaveCount(0)

  await page.getByRole('button', { name: 'Atur Ulang Filter' }).click()
  await expect(page.getByText('Menampilkan 3 dari 3 aktivitas')).toBeVisible()
  await expect(page.getByLabel('Cari pelaku, tindakan, atau ringkasan…')).toHaveValue('')
})

test('Operations and cashier cannot open organization reports or settings', async ({ page }) => {
  for (const email of ['budi@harapan.test', 'andi@harapan.test']) {
    await signIn(page, 'reports', email)
    await expect(page.getByRole('heading', { name: /akses dibatasi|laporan tidak tersedia/i })).toBeVisible()
    await expect(page.getByText('Rp 4.825.000', { exact: true })).toHaveCount(0)
    await signIn(page, 'settings', email)
    await expect(page.getByRole('heading', { name: /akses dibatasi|pengaturan tidak diizinkan/i })).toBeVisible()
  }
})

test('report screens fit mobile and respect reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await signIn(page, 'reports/trends?fromDate=2026-11-21&toDate=2026-11-27')
  await expect(page.getByRole('heading', { name: 'Tren Penjualan', level: 1 })).toBeVisible()
  const state = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches }))
  expect(state).toEqual({ overflow: false, reduced: true })
})
