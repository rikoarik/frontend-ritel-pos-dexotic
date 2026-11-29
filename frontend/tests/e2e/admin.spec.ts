import { expect, test, type Page } from '@playwright/test'

const workspace = '/workspace/harapan-pusat'

async function signIn(page: Page, destination: string, email = 'ratna@harapan.test') {
  await page.goto(destination)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
}

test('admin distinguishes paid sales, unpaid orders, and draft store scope', async ({ page }) => {
  await signIn(page, `${workspace}/overview`)
  await expect(page.getByRole('heading', { name: 'Ringkasan Toko Harapan Pusat' })).toBeVisible()
  await expect(page.getByText('Rp 4.825.000', { exact: true }).first()).toBeVisible()
  await expect(page.getByText(/9 pesanan belum dibayar \(Rp 542\.000\)/)).toBeVisible()
  await page.getByRole('combobox', { name: 'Pindah gerai' }).click()
  await page.getByRole('option', { name: 'Unit Sembako Barat' }).click()
  await expect(page.getByRole('heading', { name: 'Ringkasan Unit Sembako Barat' })).toBeVisible()
  await expect(page.getByText('Rp 4.825.000', { exact: true })).toHaveCount(0)
  await expect(page.getByText('OPN-2026-019', { exact: true })).toHaveCount(0)
})

test('mobile team review keeps invitations and active-shift revocation guarded', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await signIn(page, `${workspace}/settings/team`)
  await expect(page.getByRole('heading', { name: 'Tim & Staf Gerai' })).toBeVisible()
  const invite = page.getByRole('button', { name: 'Undang Staf', exact: true })
  await invite.click()
  const dialog = page.getByRole('dialog', { name: 'Undang Staf Baru' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('Ringkasan Kewenangan Peran: Kasir')
  await dialog.getByRole('combobox', { name: 'Peran operasional' }).click()
  await dialog.getByRole('option', { name: 'Petugas CRM' }).click()
  await expect(dialog).toContainText('Ringkasan Kewenangan Peran: Petugas CRM')
  await expect(dialog).toContainText('Ajukan Verifikasi')
  await expect(dialog.getByRole('button', { name: 'Kirim Undangan' })).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(invite).toBeFocused()
  const andi = page.locator('.admin-team-card', { hasText: 'Andi Wijaya' })
  await andi.getByRole('link', { name: 'Atur Akses' }).click()
  const drawer = page.getByRole('dialog', { name: 'Andi Wijaya' })
  await expect(drawer).toContainText('Shift #SHF-081')
  await expect(drawer.getByRole('button', { name: 'Nonaktifkan' })).toBeDisabled()
  await expect(drawer.getByRole('button', { name: 'Simpan Perubahan' })).toBeDisabled()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('admin can review scoped stock impact while posting and publication remain inactive', async ({ page }) => {
  await signIn(page, `${workspace}/approvals/OPN-2026-019`)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('OPN-2026-019')
  await expect(page.getByText('95 sak', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Tinjau Konflik Stok' })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Tolak Pengajuan' })).toBeDisabled()
  await page.getByRole('navigation').getByRole('link', { name: 'Pengaturan' }).first().click()
  const publication = page.getByRole('switch', { name: 'Publikasi etalase' })
  await expect(publication).toBeChecked()
  await expect(publication).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Simpan Perubahan' })).toBeDisabled()
})

test('denies cross-tenant workspace access while allowing own store overview', async ({ page }) => {
  await signIn(page, `${workspace}/overview`, 'hendra@tani.test')
  await expect(page.getByText('Akses dibatasi')).toBeVisible()
  await expect(page.getByText('Rp 4.825.000')).toHaveCount(0)
  await expect(page.getByText('Toko Harapan Pusat')).toHaveCount(0)
  await expect(page.getByText('OPN-2026-019')).toHaveCount(0)

  await signIn(page, '/workspace/pangan-sejahtera/overview', 'hendra@tani.test')
  await expect(page.getByRole('heading', { name: 'Ringkasan Gerai Pangan Sejahtera' })).toBeVisible()
  await expect(page.getByText('Rp 4.825.000')).toHaveCount(0)
})

test('notifications, held return review, and settings sub-nav keep sidebar Pengaturan active', async ({ page }) => {
  await signIn(page, `${workspace}/notifications`)
  await expect(page.getByRole('heading', { name: 'Notifikasi Operasional' })).toBeVisible()
  const markButtons = page.getByRole('button', { name: 'Tandai Dibaca' })
  await expect(markButtons).toHaveCount(3)
  await markButtons.first().click()
  await expect(page.getByRole('button', { name: 'Tandai Dibaca' })).toHaveCount(2)

  await page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: 'Persetujuan' }).click()
  await expect(page.getByRole('heading', { name: 'Antrean Persetujuan Operasional' })).toBeVisible()
  await expect(page.getByText(/Persetujuan pengembalian dana tetap ditahan sampai kebijakan retur tunai disahkan/)).toBeVisible()
  await page.getByRole('row', { name: /RET-2026-004/ }).getByRole('link', { name: 'Lihat Detail' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('RET-2026-004')
  await expect(page.getByRole('button', { name: 'Setujui Pengajuan' })).toBeDisabled()

  const mainNav = page.getByRole('navigation', { name: 'Navigasi utama' })
  const settingsNavLink = mainNav.getByRole('link', { name: 'Pengaturan' })
  await settingsNavLink.click()

  const subNav = page.getByRole('navigation', { name: 'Pengaturan gerai' })
  const subRoutes = [
    ['Profil & Jam Gerai', 'Profil, Jam & Publikasi Gerai'],
    ['Organisasi & Daftar Gerai', 'Organisasi & Daftar Gerai'],
    ['Tim & Staf', 'Tim & Staf Gerai'],
    ['Peran & Izin', 'Peran & Matriks Izin'],
    ['Riwayat Aktivitas', 'Riwayat Aktivitas Gerai'],
  ] as const

  for (const [linkName, headingName] of subRoutes) {
    await subNav.getByRole('link', { name: linkName }).click()
    await expect(page.getByRole('heading', { name: headingName })).toBeVisible()
    await expect(settingsNavLink).toHaveAttribute('aria-current', 'page')
  }
})

test('mobile 390x844 drawer navigation reaches Approvals without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await signIn(page, `${workspace}/overview`)
  await expect(page.getByRole('heading', { name: 'Ringkasan Toko Harapan Pusat' })).toBeVisible()

  await page.getByRole('button', { name: 'Buka navigasi' }).click()
  const navDrawer = page.getByRole('dialog', { name: 'Navigasi utama' })
  await expect(navDrawer).toBeVisible()
  await navDrawer.getByRole('link', { name: 'Persetujuan' }).click()

  await expect(page.getByRole('heading', { name: 'Antrean Persetujuan Operasional' })).toBeVisible()
  await expect(navDrawer).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('notifications deep-link, approvals search/snapshot, and activity period filter work end to end', async ({ page }) => {
  await signIn(page, `${workspace}/notifications`)
  await expect(page.getByText('3 Belum Dibaca')).toBeVisible()
  await page.getByRole('button', { name: 'Stok Menipis' }).click()
  await page.getByRole('button', { name: 'Reset Filter' }).click()
  await page.getByRole('link', { name: 'Buka Tautan' }).nth(1).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('OPN-2026-019')
  await expect(page.getByText('27 Nov 2026 · 13:10 WIB')).toBeVisible()

  await page.getByRole('link', { name: '← Kembali ke Antrean Persetujuan' }).click()
  const approvalSearch = page.getByRole('searchbox', { name: 'Cari kode, judul, atau pemohon…' })
  await approvalSearch.fill('Siti')
  await expect(page.getByText('Menampilkan 1 dari 4 pengajuan')).toBeVisible()
  await page.getByRole('row', { name: /ANG-2026-0148/ }).getByRole('link', { name: 'Tinjau' }).click()
  await expect(page.getByText('KSU-1048', { exact: true })).toBeVisible()
  await expect(page.getByText('Anggota Aktif', { exact: true })).toBeVisible()

  await page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: 'Pengaturan' }).click()
  await page.getByRole('navigation', { name: 'Pengaturan gerai' }).getByRole('link', { name: 'Riwayat Aktivitas' }).click()
  await expect(page.getByText('Menampilkan 3 dari 3 aktivitas')).toBeVisible()
  await page.getByRole('combobox', { name: 'Periode aktivitas' }).click()
  await page.getByRole('option', { name: '7 Hari Terakhir' }).click()
  await expect(page.getByText('Belum ada aktivitas di gerai ini.')).toBeVisible()
  await page.getByRole('button', { name: 'Reset Filter' }).click()
  await expect(page.getByText('Menampilkan 3 dari 3 aktivitas')).toBeVisible()
})
