import { expect, test, type Page } from '@playwright/test'

async function signIn(page: Page, destination: string, email = 'bagus@platform.test') {
  await page.goto(destination)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
}

test('desktop platform flow covers shell overlays, overview, organizations dialogs, stores, 8-account access, audit, and account menu', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, '/staff/login')

  await expect(page).toHaveURL(/\/platform$/)
  await expect(page.getByRole('heading', { name: 'Ringkasan Platform' })).toBeVisible()
  await expect(page.getByText('2 dari 4')).toBeVisible()
  await expect(page.getByText('2 dari 5')).toBeVisible()
  await expect(page.getByText('2 Tertunda')).toBeVisible()
  await expect(page.getByText(/Koperasi Warga Mandiri \(KWM-BDG\)/).first()).toBeVisible()
  await expect(page.getByText(/Unit Sembako Barat \(KSU-HPN\)/).first()).toBeVisible()

  await page.getByRole('button', { name: 'Pengalih organisasi' }).click()
  await expect(page.getByText('Data transaksi & stok tiap organisasi tetap terisolasi')).toBeVisible()
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'Pencarian Cepat Platform' }).click()
  await page.getByRole('combobox', { name: 'Cari organisasi, gerai, tiket, atau menu platform' }).fill('Unit Sembako Barat')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/platform\/stores\/sembako-barat$/)

  const mainNav = page.getByRole('navigation', { name: 'Navigasi utama' })
  await mainNav.getByRole('link', { name: 'Organisasi' }).click()
  await expect(page.getByRole('heading', { name: 'Organisasi' })).toBeVisible()

  await page.getByRole('searchbox', { name: 'Cari nama atau kode organisasi…' }).fill('Harapan')
  await expect(page.getByText('Menampilkan 1 dari 4 organisasi')).toBeVisible()
  await page.getByRole('button', { name: 'Reset Filter' }).click()
  await expect(page.getByText('Menampilkan 4 dari 4 organisasi')).toBeVisible()

  await page.getByRole('link', { name: 'Koperasi Serba Usaha Harapan' }).click()
  await expect(page.getByRole('heading', { name: 'Koperasi Serba Usaha Harapan' })).toBeVisible()
  await page.getByRole('button', { name: 'Ubah Status' }).click()
  await expect(page.getByRole('dialog', { name: 'Tangguhkan Organisasi?' })).toBeVisible()
  await page.getByRole('button', { name: 'Batal' }).click()

  await page.getByRole('button', { name: 'Gerai & Kesiapan' }).click()
  await expect(page.getByRole('link', { name: 'Toko Harapan Pusat' })).toBeVisible()
  await page.getByRole('button', { name: 'Kuota & Fitur' }).click()
  await expect(page.getByRole('heading', { name: 'Kuota Sumber Daya Organisasi' })).toBeVisible()
  await page.getByRole('button', { name: 'Siklus Hidup & Akses' }).click()
  await page.getByRole('link', { name: 'Lihat Siklus Hidup' }).click()
  await expect(page).toHaveURL(/\/lifecycle$/)
  await expect(page.getByRole('heading', { name: 'Siklus Hidup Organisasi', level: 1 })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ubah Status' })).toBeDisabled()
  await page.getByRole('button', { name: 'Ajukan Arsip' }).click()
  await expect(page.getByRole('button', { name: 'Arsipkan Permanen' })).toBeDisabled()
  await page.getByRole('button', { name: 'Batal' }).click()

  await mainNav.getByRole('link', { name: 'Gerai' }).click()
  await expect(page.getByRole('heading', { name: 'Seluruh Gerai' })).toBeVisible()
  await page.getByRole('link', { name: 'Unit Sembako Barat' }).click()
  await expect(page).toHaveURL(/\/platform\/stores\/sembako-barat$/)
  await expect(page.getByText('/s/sembako-barat').first()).toBeVisible()

  await mainNav.getByRole('link', { name: 'Pengguna & Akses' }).click()
  await expect(page.getByRole('heading', { name: 'Akses Platform & Admin Organisasi' })).toBeVisible()
  await expect(page.getByText('r***i@ksuharapan.id')).toBeVisible()
  const ratnaRow = page.getByRole('row').filter({ hasText: 'Ratna Sari' })
  await ratnaRow.getByRole('button', { name: 'Detail' }).click()
  await expect(page.getByRole('button', { name: 'Cabut Akses' })).toBeDisabled()
  await page.getByRole('link', { name: 'Direktori Pengguna' }).click()
  await expect(page.getByRole('button', { name: 'Semua Akun (8)' })).toBeVisible()

  await mainNav.getByRole('link', { name: 'Keamanan & Audit' }).click()
  await expect(page.getByRole('heading', { name: 'Keamanan & Audit Platform' })).toBeVisible()
  await page.getByRole('row').filter({ hasText: 'Tinjau kesiapan gerai' }).getByRole('button', { name: 'Detail' }).click()
  await expect(page.getByRole('heading', { name: 'Detail Peristiwa' })).toBeVisible()

  await page.locator('summary', { hasText: 'Bagus Prasetyo' }).click()
  await page.getByRole('link', { name: 'Akun & Keamanan' }).click()
  await expect(page).toHaveURL(/\/platform\/account$/)
  await expect(page.getByRole('heading', { name: 'Akun Superadmin' })).toBeVisible()

  await page.locator('summary', { hasText: 'Bagus Prasetyo' }).click()
  await expect(page.getByRole('button', { name: 'Keluar' })).toBeVisible()
})

test('mobile platform shell keeps drawer, bottom dock, and core views free of horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await signIn(page, '/platform')

  await expect(page.getByRole('heading', { name: 'Ringkasan Platform' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  const bottomNav = page.getByRole('navigation', { name: 'Navigasi cepat' })
  await expect(bottomNav).toBeVisible()

  await page.getByRole('button', { name: 'Buka navigasi' }).click()
  const drawer = page.getByRole('dialog', { name: 'Navigasi utama' })
  await expect(drawer).toBeVisible()
  await drawer.getByRole('link', { name: 'Gerai' }).click()
  await expect(drawer).not.toBeVisible()
  await expect(page.getByRole('heading', { name: 'Seluruh Gerai' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  await bottomNav.getByRole('link', { name: 'Organisasi' }).click()
  await expect(page.getByRole('heading', { name: 'Organisasi' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  await bottomNav.getByRole('link', { name: 'Pengguna' }).click()
  await expect(page.getByRole('heading', { name: 'Direktori Pengguna Platform' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('non-platform roles are denied access to /platform/organizations without tenant data leakage', async ({ page }) => {
  for (const email of ['ratna@harapan.test', 'andi@harapan.test']) {
    await signIn(page, '/platform/organizations', email)
    await expect(page).toHaveURL(/\/select-workspace$/)

    await page.evaluate(() => {
      window.history.pushState(null, '', '/platform/organizations')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })

    await expect(page.getByRole('heading', { name: 'Akses dibatasi' })).toBeVisible()
    await expect(page.getByText('Koperasi Warga Mandiri')).toHaveCount(0)
    await expect(page.getByText('Koperasi Nelayan Bahari')).toHaveCount(0)
    await expect(page.getByText('KTS-JBR')).toHaveCount(0)
  }
})

test('desktop platform flow covers features, AI config/usage, support reply, health incident, announcements, security, and global settings', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, '/platform/features')

  await expect(page.getByRole('heading', { name: 'Manajemen Fitur & Rilis' })).toBeVisible()
  await expect(page.getByText('Katalog & Pesan Ambil di Toko')).toBeVisible()
  await page.getByRole('button', { name: 'Paket & Langganan (Proposal)' }).click()
  await expect(page.getByText('Modul Non-Penagihan — Terkunci Kebijakan')).toBeVisible()

  await page.getByRole('link', { name: 'Konfigurasi AI' }).click()
  await expect(page.getByRole('heading', { name: 'Konfigurasi Penyedia AI & Batas' })).toBeVisible()
  await page.getByRole('button', { name: 'Uji Koneksi & Riwayat AI' }).click()
  await page.getByRole('button', { name: 'Jalankan Uji Koneksi' }).click()
  await expect(page.getByText(/Pemeriksaan baca-saja selesai/)).toBeVisible()
  await page.getByRole('button', { name: 'Tutup', exact: true }).click()

  await page.getByRole('link', { name: 'Pemakaian AI' }).click()
  await expect(page.getByRole('heading', { name: 'Penggunaan & Biaya AI' })).toBeVisible()
  await expect(page.getByText('Rp 1.482.000')).toBeVisible()
  await page.getByRole('button', { name: '7 Hari' }).click()
  await expect(page.getByText('Rp 362.000')).toBeVisible()

  const mainNav = page.getByRole('navigation', { name: 'Navigasi utama' })
  await mainNav.getByRole('link', { name: 'Pusat Bantuan' }).click()
  await expect(page.getByRole('heading', { name: 'Pusat Bantuan & Eskalasi Organisasi' })).toBeVisible()
  await expect(page.getByText('Diagnostik Baca-Saja', { exact: true })).toBeVisible()
  await page.getByRole('textbox', { name: 'Isi Pesan' }).fill('Update diagnostik layanan dari E2E.')
  await page.getByRole('button', { name: 'Kirim Balasan' }).click()
  await expect(page.getByText('Update diagnostik layanan dari E2E.')).toBeVisible()

  await page.getByRole('link', { name: '#INC-2026-07' }).click()
  await expect(page.getByRole('heading', { name: 'Kesehatan Sistem & Integrasi' })).toBeVisible()
  await page.getByRole('button', { name: 'Kelola Insiden & Pemulihan' }).click()
  await expect(page.getByText(/Terverifikasi Aktif/)).toBeVisible()
  await page.getByRole('button', { name: 'Tutup', exact: true }).click()

  await mainNav.getByRole('link', { name: 'Pengumuman' }).click()
  await expect(page.getByRole('heading', { name: 'Pengumuman Platform' })).toBeVisible()
  await page.getByRole('textbox', { name: 'Judul Pengumuman' }).fill('Spanduk Uji Operasional')
  await expect(page.getByText('Spanduk Uji Operasional')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Terbitkan Pengumuman' })).toBeDisabled()

  await mainNav.getByRole('link', { name: 'Keamanan & Audit' }).click()
  await page.getByRole('link', { name: 'Kebijakan Keamanan' }).click()
  await expect(page.getByRole('heading', { name: 'Kebijakan Keamanan Platform' })).toBeVisible()
  await expect(page.getByText('Andi Setiawan')).toBeVisible()

  await mainNav.getByRole('link', { name: 'Pengaturan Global' }).click()
  await expect(page.getByRole('heading', { name: 'Pengaturan Global Platform' })).toBeVisible()
  await page.getByRole('button', { name: 'Mode Pemeliharaan', exact: true }).click()
  await page.getByRole('textbox', { name: /AKTIFKAN PEMELIHARAAN/ }).fill('AKTIFKAN PEMELIHARAAN')
  await expect(page.getByText(/Frasa konfirmasi cocok/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Aktifkan Mode Pemeliharaan' })).toBeDisabled()
})
