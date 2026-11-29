import { expect, test } from '@playwright/test'

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`custom overlay has real bounded playback and live preference support (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/workspace/harapan-pusat/pos')
    await page.getByLabel('Email').fill('andi@harapan.test')
    await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
    await page.getByRole('button', { name: 'Masuk', exact: true }).click()
    const trigger = page.getByRole('button', { name: 'Tautkan Pelanggan', exact: true })
    await trigger.focus()
    await trigger.evaluate(element => (element as HTMLButtonElement).click())
    const dialog = page.getByRole('dialog', { name: 'Tautkan Pelanggan & Anggota' })
    const playback = await dialog.evaluate(element => ({
      duration: parseFloat(getComputedStyle(element).animationDuration),
      animation: getComputedStyle(element).animationName,
      active: element.getAnimations().map(animation => ({ state: animation.playState, duration: animation.effect?.getTiming().duration })),
    }))
    if (reducedMotion === 'no-preference') {
      expect(playback.animation).toBe('rp-overlay-enter')
      expect(playback.duration).toBeGreaterThan(0)
      expect(playback.duration).toBeLessThanOrEqual(.2)
      expect(playback.active.some(animation => animation.state === 'running')).toBe(true)
    } else {
      expect(playback.animation).toBe('none')
      expect(playback.active).toHaveLength(0)
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(() => dialog.evaluate(element => getComputedStyle(element).animationName)).toBe('none')
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--rp-motion-distance').trim())).toBe('0px')
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(trigger).toBeFocused()
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect.poll(() => page.evaluate(() => {
      const duration = getComputedStyle(document.documentElement).getPropertyValue('--rp-motion-enter').trim()
      return parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000)
    })).toBe(200)
  })
}

test('mobile cart preserves scroll and restores its current trigger across repeated activations', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/workspace/harapan-pusat/pos')
  await page.getByLabel('Email').fill('andi@harapan.test')
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  const trigger = page.getByRole('button', { name: 'Keranjang', exact: true })
  await expect(trigger).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, 120))
  const scrollBefore = await page.evaluate(() => scrollY)
  expect(scrollBefore).toBeGreaterThan(0)
  for (let attempt = 0; attempt < 2; attempt += 1) {
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: 'Keranjang Penjualan' })
    await expect(dialog).toBeVisible()
    expect(await dialog.evaluate(element => element.contains(document.activeElement))).toBe(true)
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(trigger).toBeFocused()
    expect(await page.evaluate(() => scrollY)).toBe(scrollBefore)
  }
})

test('coarse-pointer mobile controls accept rapid taps and keep drawer touch dismissal usable', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  try {
    const page = await context.newPage()
    await page.goto('http://127.0.0.1:4173/workspace/harapan-pusat/pos')
    await page.getByLabel('Email').fill('andi@harapan.test')
    await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
    await page.getByRole('button', { name: 'Masuk', exact: true }).tap()
    const product = page.getByRole('button', { name: /Beras Pandan Wangi 5 kg/i })
    for (let index = 0; index < 3; index += 1) await product.tap()
    expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true)
    await page.getByRole('button', { name: 'Keranjang', exact: true }).tap()
    const cart = page.getByRole('dialog', { name: 'Keranjang Penjualan' })
    await expect(cart.locator('.pos-stepper-value')).toHaveText('3')
    await expect(cart.getByRole('status', { name: /Total/ })).toHaveText('Rp 216.000')
    await cart.getByRole('button', { name: 'Tutup', exact: true }).tap()
    await expect(cart).not.toBeVisible()
    await page.getByRole('button', { name: 'Buka navigasi' }).tap()
    await expect(page.locator('dialog.rp-drawer')).toBeVisible()
    await page.getByRole('button', { name: 'Tutup navigasi', exact: true }).tap()
    await expect(page.locator('dialog.rp-drawer')).not.toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  } finally { await context.close() }
})
