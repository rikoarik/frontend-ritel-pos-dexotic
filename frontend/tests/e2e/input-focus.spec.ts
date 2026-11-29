import { expect, test, type Locator, type Page } from '@playwright/test'

const workspace = '/workspace/harapan-pusat'

async function signIn(page: Page, path: string, email: string) {
  await page.goto(`${workspace}/${path}`)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
}

async function expectSingleFocusBorder(input: Locator) {
  await input.evaluate((element) => (element as HTMLElement).blur())
  const before = await input.evaluate((element) => {
    const shell = element.closest('.rp-input-shell')
    return shell ? getComputedStyle(shell).borderTopColor : null
  })
  await input.focus()
  const state = await input.evaluate((element) => {
    const shell = element.closest('.rp-input-shell')
    return {
      outline: getComputedStyle(element).outlineStyle,
      border: shell ? getComputedStyle(shell).borderTopColor : null,
    }
  })
  expect(state.outline).toBe('none')
  expect(state.border).not.toBe(before)
}

test('public bordered input shells focus with one accent border', async ({ page }) => {
  await page.goto('/s/harapan-pusat/catalog')
  await expectSingleFocusBorder(page.getByRole('searchbox', { name: 'Cari produk' }))

  await page.goto('/s/harapan-pusat/chat')
  await expectSingleFocusBorder(page.getByRole('textbox', { name: 'Pesan untuk asisten belanja' }))

  await page.goto('/stores')
  await expectSingleFocusBorder(page.locator('#storefront-slug'))
})

test('workspace date and stock fields keep one visible focus border', async ({ page }) => {
  await signIn(page, 'reports', 'ratna@harapan.test')
  await expectSingleFocusBorder(page.locator('.report-date-control input').first())

  await signIn(page, 'inventory/lookup', 'budi@harapan.test')
  await expectSingleFocusBorder(page.getByRole('searchbox', { name: 'Cari nama produk, SKU, atau barcode' }))

  await signIn(page, 'overview', 'ratna@harapan.test')
  await page.getByRole('button', { name: /Cari menu/ }).click()
  await expectSingleFocusBorder(page.getByRole('textbox', { name: 'Cari halaman' }))
})
