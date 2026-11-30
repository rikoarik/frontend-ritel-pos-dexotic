import { expect, test, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const evidence = resolve(process.cwd(), '../02-frontend/customer-checkout-evidence')
mkdirSync(evidence, { recursive: true })

// Keep one SPA/adapter instance through cross-role navigation. A hard reload
// intentionally resets the in-memory mock and is not backend persistence.
async function route(page: Page, path: string) {
  await page.evaluate((next) => {
    history.pushState(null, '', next)
    dispatchEvent(new PopStateEvent('popstate'))
  }, path)
}

async function login(page: Page, email: string) {
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
}

async function switchStaff(page: Page, email: string) {
  await route(page, '/workspace/harapan-pusat/orders')
  await page.locator('summary.rp-account-summary').click()
  await page.getByRole('button', { name: 'Keluar', exact: true }).click()
  await login(page, email)
}

test('guest chat through customer order, Operations, cash settlement, ledger, report and own receipt', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/s/harapan-pusat')
  await page.getByRole('button', { name: 'Belanja lewat chat', exact: true }).first().click()
  const composer = page.getByRole('textbox', { name: 'Pesan untuk asisten belanja' })
  await composer.fill('Minyak goreng 1 L 2 botol')
  await composer.press('Enter')
  await page.getByRole('button', { name: 'Masukkan ke Keranjang' }).click()
  await expect(page.locator('.customer-chat-cart')).toContainText('Minyak Goreng 1 L')
  await page.getByRole('button', { name: 'Lanjut ke Checkout', exact: true }).first().click()
  await login(page, 'siti.aminah@wargamandiri.id')
  await expect(page.getByRole('heading', { name: 'Gabungkan keranjang', exact: true })).toBeVisible()
  await page.getByRole('combobox').selectOption('sum')
  await page.screenshot({ path: resolve(evidence, 'merge-desktop.png'), fullPage: true })
  await page.getByRole('button', { name: 'Gabungkan & Lanjutkan' }).click()
  await page.getByRole('button', { name: 'Periksa Harga & Stok' }).click()
  await page.screenshot({ path: resolve(evidence, 'quote-desktop.png'), fullPage: true })
  await page.getByRole('button', { name: 'Konfirmasi Pesanan', exact: true }).click()
  await expect(page.getByRole('heading', { name: /Detail Pesanan ORD-/ })).toBeVisible()
  const orderId = /ORD-\d{4}-\d+/.exec(await page.locator('h1').innerText())![0]
  await expect(page.getByText('Belum Lunas', { exact: true })).toBeVisible()
  await page.screenshot({ path: resolve(evidence, 'created-desktop.png'), fullPage: true })

  await route(page, '/workspace/harapan-pusat/orders')
  await login(page, 'budi@harapan.test')
  await page.getByRole('link', { name: orderId, exact: true }).click()
  await page.getByRole('button', { name: 'Terima & Siapkan' }).click()
  await page.getByRole('checkbox', { name: 'Verifikasi kelengkapan Minyak Goreng 1 L' }).check()
  await page.getByRole('button', { name: 'Tandai Siap Diambil' }).click()
  const ready = page.getByRole('dialog', { name: 'Konfirmasi Pesanan Siap Diambil' })
  await ready.getByRole('combobox').click()
  await page.getByRole('option', { name: 'Loker A-02' }).click()
  await ready.getByRole('button', { name: 'Konfirmasi Siap Diambil' }).click()
  await route(page, `/customer/orders/${orderId}`)
  await expect(page.locator('.customer-pickup strong')).toHaveText(/^\d{8}$/)
  const code = (await page.locator('.customer-pickup strong').innerText()).trim()

  await switchStaff(page, 'andi@harapan.test')
  await route(page, `/workspace/harapan-pusat/pos/pickup/${orderId}`)
  await page.getByLabel('Kode ambil atau nomor pesanan').fill(code)
  await page.getByRole('button', { name: 'Cari Kode' }).click()
  await page.getByLabel('Kode ambil dan identitas pembeli telah dicocokkan.').check()
  await page.getByLabel('Fisik seluruh barang di loker telah diperiksa bersama pembeli.').check()
  await page.getByRole('button', { name: 'Serah & Selesaikan Pembayaran' }).click()
  await expect(page.getByRole('heading', { name: 'Transaksi Berhasil' })).toBeVisible()

  await route(page, `/customer/orders/${orderId}/receipt`)
  await expect(page.getByRole('heading', { name: 'Struk Digital', level: 1 })).toBeVisible()
  await expect(page.locator('.customer-total')).toContainText('Rp 52.500')
  await switchStaff(page, 'ratna@harapan.test')
  await route(page, '/workspace/harapan-pusat/inventory/ledger')
  await expect(page.getByText(orderId, { exact: false }).first()).toBeVisible()
  await route(page, '/workspace/harapan-pusat/reports')
  await expect(page.getByRole('heading', { name: /Laporan/ }).first()).toBeVisible()
  await expect(page.getByText('Rp 4.877.500', { exact: true }).first()).toBeVisible()
  await route(page, '/customer/orders')
  await expect(page.getByRole('link', { name: orderId, exact: true })).toBeVisible()
})

for (const viewport of [{ width: 1440, height: 900 }, { width: 820, height: 900 }, { width: 390, height: 844 }]) {
  test(`customer auth and account fit ${viewport.width}px, keyboard and reduced motion`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/customer/login')
    await expect(page.getByRole('heading', { name: 'Masuk ke akun pelanggan', exact: true })).toBeVisible()
    await page.screenshot({ path: resolve(evidence, `login-${viewport.width}-reduced.png`), fullPage: true })
    await page.getByLabel('Email', { exact: true }).focus()
    await expect(page.getByLabel('Email', { exact: true })).toBeFocused()
    await login(page, 'siti.aminah@wargamandiri.id')
    await expect(page.getByRole('heading', { name: 'Akun Saya', exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: resolve(evidence, `account-${viewport.width}-reduced.png`), fullPage: true })
    await route(page, '/s/harapan-pusat/checkout')
    await page.getByRole('button', { name: 'Periksa Harga & Stok' }).click()
    await page.screenshot({ path: resolve(evidence, `quote-${viewport.width}-reduced.png`), fullPage: true })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}

test('unverified customer cannot quote and customer identity cannot enter staff workspace', async ({ page }) => {
  await page.goto('/customer/login?next=%2Fs%2Fharapan-pusat%2Fcheckout')
  await login(page, 'budi.unverified@wargamandiri.id')
  await expect(page.getByText(/belum terverifikasi/i).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Konfirmasi Pesanan', exact: true })).toHaveCount(0)
  await route(page, '/workspace/harapan-pusat/orders')
  await expect(page.getByRole('heading', { name: /Masuk/ })).toBeVisible()
  await expect(page.getByText('ORD-2026-0214', { exact: true })).toHaveCount(0)
})

test('customer cannot read foreign orders and can access own historical closed-store order', async ({ page }) => {
  await page.goto('/customer/login')
  await login(page, 'siti.aminah@wargamandiri.id')
  await route(page, '/customer/orders/ORD-2026-0211')
  await expect(page.getByText(/Pesanan tidak ditemukan|Informasi akun belum|belum dapat dimuat/i).first()).toBeVisible()
  await expect(page.getByText('Bapak Ahmad Fauzi', { exact: true })).toHaveCount(0)
  await route(page, '/s/sembako-barat')
  await page.getByRole('button', { name: 'Lihat Pesanan Saya' }).click()
  await expect(page.getByRole('link', { name: 'ORD-2026-0188', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'ORD-2026-0188', exact: true }).click()
  await expect(page.getByRole('heading', { name: /Detail Pesanan ORD-2026-0188/ })).toBeVisible()
})

test('expired quote requires recheck and expired session returns to customer login without submission', async ({ page }) => {
  await page.clock.install()
  await page.goto('/customer/login?next=%2Fs%2Fharapan-pusat%2Fcheckout')
  await login(page, 'siti.aminah@wargamandiri.id')
  await page.getByRole('button', { name: 'Periksa Harga & Stok' }).click()
  await page.clock.fastForward(5 * 60 * 1000)
  await page.getByRole('button', { name: 'Konfirmasi Pesanan', exact: true }).click()
  await expect(page.getByText(/Ringkasan harga sudah kedaluwarsa/i)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Konfirmasi Pesanan', exact: true })).toHaveCount(0)
  await page.clock.fastForward(11 * 60 * 1000)
  await page.getByRole('button', { name: 'Periksa Harga & Stok' }).click()
  await expect(page.getByRole('heading', { name: 'Masuk ke akun pelanggan' })).toBeVisible()
  await login(page, 'siti.aminah@wargamandiri.id')
  await expect(page.locator('.customer-checkout-summary')).toContainText('Minyak Goreng 1 L')
})
