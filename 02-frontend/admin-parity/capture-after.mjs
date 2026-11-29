// Consolidated post-refinement capture for every UX-02 Admin state.
// Requires a running dev/mock-preview server (default http://127.0.0.1:4187).
import { chromium } from '../../frontend/node_modules/playwright/index.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const base = process.env.ADMIN_BASE ?? 'http://127.0.0.1:4187'
const workspace = '/workspace/harapan-pusat'
const root = resolve(import.meta.dirname)
const shell = resolve(root, 'shell/after')
const core = resolve(root, 'core/after')
const access = resolve(root, 'access/after')
await Promise.all([mkdir(shell, { recursive: true }), mkdir(core, { recursive: true }), mkdir(access, { recursive: true })])

const browser = await chromium.launch({ headless: true })
const results = []

async function session(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  return { context, page, errors }
}

async function signIn(page, route) {
  await page.goto(`${base}${workspace}/${route}`)
  await page.getByLabel('Email').fill('ratna@harapan.test')
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await page.locator('h1').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
}

async function shot(page, dir, name, { overlay } = {}) {
  if (overlay) await overlay()
  await page.screenshot({ path: resolve(dir, `${name}.png`), animations: 'disabled', fullPage: false })
  results.push({
    name,
    overlay: Boolean(overlay),
    viewport: page.viewportSize(),
    errors: [],
    horizontalOverflow: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
  })
}

// --- Shell / shell pages -------------------------------------------------------
for (const [name, width, height] of [
  ['desktop', 1440, 900],
  ['compact', 1280, 800],
  ['tablet-landscape', 1024, 768],
  ['tablet-portrait', 768, 1024],
  ['mobile', 390, 844],
  ['mobile-small', 360, 800],
]) {
  const { context, page, errors } = await session(width, height)
  await signIn(page, 'overview')
  await page.screenshot({ path: resolve(shell, `${name}-overview.png`), animations: 'disabled' })
  results.push({ name: `${name}-overview`, viewport: { width, height }, errors, horizontalOverflow: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth) })

  const switcher = page.getByRole('combobox', { name: 'Pindah gerai' })
  if (await switcher.isVisible()) {
    await switcher.click()
    await page.screenshot({ path: resolve(shell, `${name}-switcher.png`), animations: 'disabled' })
    results.push({ name: `${name}-switcher`, viewport: { width, height }, errors, horizontalOverflow: false })
    await page.keyboard.press('Escape')
  }
  await context.close()
}

// --- Desktop overlays ----------------------------------------------------------
{
  const { context, page, errors } = await session(1440, 900)
  await signIn(page, 'overview')

  await page.locator('.rp-workspace-search').click()
  await page.getByRole('dialog', { name: 'Menu ruang kerja' }).waitFor()
  await page.screenshot({ path: resolve(shell, 'desktop-command.png'), animations: 'disabled' })
  results.push({ name: 'desktop-command', viewport: { width: 1440, height: 900 }, errors, horizontalOverflow: false })
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'Notifikasi operasional' }).click()
  await page.getByRole('dialog', { name: 'Notifikasi Terbaru' }).waitFor()
  await page.screenshot({ path: resolve(shell, 'desktop-notification-popover.png'), animations: 'disabled' })
  results.push({ name: 'desktop-notification-popover', viewport: { width: 1440, height: 900 }, errors, horizontalOverflow: false })
  await page.keyboard.press('Escape')

  await page.getByLabel('Akun Ratna Sari').click()
  await page.screenshot({ path: resolve(shell, 'desktop-account.png'), animations: 'disabled' })
  results.push({ name: 'desktop-account', viewport: { width: 1440, height: 900 }, errors, horizontalOverflow: false })
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'Notifikasi operasional' }).click()
  await page.getByRole('link', { name: /Buka Semua Notifikasi/ }).click()
  await page.getByRole('heading', { name: 'Notifikasi Operasional' }).waitFor()
  await page.screenshot({ path: resolve(shell, 'desktop-notifications.png'), animations: 'disabled' })
  results.push({ name: 'desktop-notifications', viewport: { width: 1440, height: 900 }, errors, horizontalOverflow: false })
  await context.close()
}

// --- Mobile overlays -----------------------------------------------------------
{
  const { context, page, errors } = await session(390, 844)
  await signIn(page, 'overview')
  await page.getByRole('button', { name: 'Buka navigasi' }).click()
  await page.getByRole('dialog', { name: 'Navigasi utama' }).waitFor()
  await page.screenshot({ path: resolve(shell, 'mobile-drawer.png'), animations: 'disabled' })
  results.push({ name: 'mobile-drawer', viewport: { width: 390, height: 844 }, errors, horizontalOverflow: false })
  await page.keyboard.press('Escape')

  await page.getByLabel('Akun Ratna Sari').click()
  await page.screenshot({ path: resolve(shell, 'mobile-account.png'), animations: 'disabled' })
  results.push({ name: 'mobile-account', viewport: { width: 390, height: 844 }, errors, horizontalOverflow: false })
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'Notifikasi operasional' }).click()
  await page.getByRole('link', { name: /Buka Semua Notifikasi/ }).click()
  await page.getByRole('heading', { name: 'Notifikasi Operasional' }).waitFor()
  await page.screenshot({ path: resolve(shell, 'mobile-notifications.png'), animations: 'disabled' })
  results.push({ name: 'mobile-notifications', viewport: { width: 390, height: 844 }, errors, horizontalOverflow: false })
  await context.close()
}

// --- Core ----------------------------------------------------------------------
for (const [name, route, width, height] of [
  ['dashboard-desktop', 'overview', 1440, 900],
  ['dashboard-mobile', 'overview', 390, 844],
  ['dashboard-rail', 'overview', 1280, 800],
  ['store-desktop', 'settings/store', 1440, 900],
  ['store-mobile', 'settings/store', 390, 844],
  ['store-tablet', 'settings/store', 768, 1024],
  ['organization-desktop', 'settings/organization', 1440, 900],
  ['activity-desktop', 'settings/activity', 1440, 900],
]) {
  const { context, page, errors } = await session(width, height)
  await signIn(page, route)
  await page.screenshot({ path: resolve(core, `${name}.png`), animations: 'disabled' })
  results.push({ name, viewport: { width, height }, errors, horizontalOverflow: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth) })
  await context.close()
}

// --- Access --------------------------------------------------------------------
for (const [name, route, width, height, overlay] of [
  ['03-team', 'settings/team', 1440, 900],
  ['04-invite', 'settings/team', 1440, 900, 'invite'],
  ['05-staff-drawer', 'settings/team', 1440, 900, 'staff'],
  ['06-roles', 'settings/roles', 1440, 900],
  ['07-approvals', 'approvals', 1440, 900],
  ['08-opname', 'approvals/OPN-2026-019', 1440, 900],
  ['10-account', 'account', 1440, 900],
  ['03-team-mobile', 'settings/team', 390, 844],
  ['04-invite-mobile', 'settings/team', 390, 844, 'invite'],
  ['07-approvals-mobile', 'approvals', 390, 844],
  ['08-opname-mobile', 'approvals/OPN-2026-019', 390, 844],
  ['07-approvals-tablet', 'approvals', 1024, 768],
  ['08-opname-mobile-small', 'approvals/OPN-2026-019', 360, 800],
  ['04-invite-mobile-sheet', 'settings/team', 430, 932, 'invite'],
]) {
  const { context, page, errors } = await session(width, height)
  await signIn(page, route)
  if (overlay === 'invite') {
    await page.getByRole('button', { name: 'Undang Staf', exact: true }).click()
    await page.getByRole('dialog', { name: 'Undang Staf Baru' }).waitFor()
  }
  if (overlay === 'staff') {
    await page.getByRole('row', { name: /Andi Wijaya/ }).getByRole('link', { name: 'Atur Akses' }).click()
    await page.getByRole('dialog', { name: 'Andi Wijaya' }).waitFor()
  }
  await page.screenshot({ path: resolve(access, `${name}.png`), animations: 'disabled' })
  const overlayErrors = overlay ? errors : []
  results.push({ name, viewport: { width, height }, overlay: overlay ?? null, errors: overlayErrors, horizontalOverflow: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth) })
  await context.close()
}

await browser.close()
await writeFile(resolve(root, 'after-capture-results.json'), `${JSON.stringify(results, null, 2)}\n`)
const failures = results.filter(result => result.errors.length || result.horizontalOverflow)
console.log(`${results.length} states captured; ${failures.length} failures`)
if (failures.length) {
  console.log(JSON.stringify(failures, null, 2))
  process.exitCode = 1
}
