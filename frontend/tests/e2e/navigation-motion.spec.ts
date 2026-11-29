import { expect, test } from '@playwright/test'

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`navigation overlays preserve keyboard ownership (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/platform')
    await page.getByLabel('Email').fill('bagus@platform.test')
    await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
    await page.getByRole('button', { name: 'Masuk', exact: true }).click()
    const rail = page.getByRole('button', { name: 'Ciutkan atau perluas navigasi' })
    await rail.click()
    await expect(page.locator('.rp-app')).toHaveAttribute('data-rail', 'true')
    await rail.click()
    await expect(page.locator('.rp-app')).toHaveAttribute('data-rail', 'false')
    const account = page.locator('.rp-account-summary')
    await account.click()
    await page.getByRole('link', { name: 'Akun & Keamanan', exact: true }).focus()
    await page.keyboard.press('Escape')
    await expect(account).toBeFocused()
    await expect(page.locator('.rp-account')).not.toHaveAttribute('open', '')
    await account.click()
    await page.getByRole('heading', { name: 'Ringkasan Platform' }).click()
    await expect(page.locator('.rp-account')).not.toHaveAttribute('open', '')

    await page.setViewportSize({ width: 390, height: 844 })
    const menu = page.getByRole('button', { name: 'Buka navigasi' })
    const drawer = page.locator('dialog.rp-drawer')
    for (let attempt = 0; attempt < 2; attempt += 1) {
      await menu.click()
      await expect(drawer).toBeVisible()
      await expect(menu).toHaveAttribute('aria-expanded', 'true')
      await expect(page.locator('html')).toHaveCSS('overflow', 'hidden')
      await page.keyboard.press('Escape')
      await expect(drawer).not.toBeVisible()
      await expect(menu).toBeFocused()
      await expect(menu).toHaveAttribute('aria-expanded', 'false')
    }
    await menu.click()
    await drawer.getByRole('link', { name: 'Organisasi', exact: true }).click()
    await expect(drawer).not.toBeVisible()
    await expect(page).toHaveURL(/\/platform\/organizations$/)
    await menu.click()
    await page.setViewportSize({ width: 1440, height: 900 })
    await expect(drawer).not.toBeVisible()
    await expect(rail).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (reducedMotion === 'reduce') {
      expect(await drawer.evaluate(element => getComputedStyle(element).transform)).toBe('none')
    }
  })
}
