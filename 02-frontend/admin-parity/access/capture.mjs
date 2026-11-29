// Capture owned Admin access screens against a running mock-preview or dev server.
import { chromium } from '../../../frontend/node_modules/@playwright/test/index.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const [base = 'http://127.0.0.1:5173', phase = 'before'] = process.argv.slice(2)
const output = resolve('02-frontend/admin-parity/access', phase)
const variants = (process.env.ACCESS_VARIANTS ?? '').split(',').filter(Boolean)
const baseCases = [
  ['03-team', 'settings/team', 'desktop'],
  ['04-invite', 'settings/team', 'desktop', 'invite'],
  ['05-staff-drawer', 'settings/team', 'desktop', 'staff'],
  ['06-roles', 'settings/roles', 'desktop'],
  ['07-approvals', 'approvals', 'desktop'],
  ['08-opname', 'approvals/OPN-2026-019', 'desktop'],
  ['10-account', 'account', 'desktop'],
  ['03-team-mobile', 'settings/team', 'mobile'],
  ['04-invite-mobile', 'settings/team', 'mobile', 'invite'],
  ['07-approvals-mobile', 'approvals', 'mobile'],
  ['08-opname-mobile', 'approvals/OPN-2026-019', 'mobile'],
  ['07-approvals-tablet', 'approvals', 'tablet'],
  ['08-opname-mobile-small', 'approvals/OPN-2026-019', 'small'],
  ['04-invite-mobile-sheet', 'settings/team', 'sheet', 'invite'],
]
const cases = variants.length ? baseCases.filter(([name]) => variants.some(variant => name.includes(variant))) : baseCases
await mkdir(output, { recursive: true })
const browser = await chromium.launch()
const results = []
try {
  for (const [name, route, viewport, overlay] of cases) {
    const sizes = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 }, tablet: { width: 1024, height: 768 }, small: { width: 360, height: 800 }, sheet: { width: 430, height: 932 } }
    const context = await browser.newContext({ viewport: sizes[viewport], deviceScaleFactor: 1, reducedMotion: 'reduce' })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(`${base}/workspace/harapan-pusat/${route}`)
    await page.getByLabel('Email').fill('ratna@harapan.test')
    await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
    await page.getByRole('button', { name: 'Masuk', exact: true }).click()
    await page.locator('h1').first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    if (overlay === 'invite') await page.getByRole('button', { name: 'Undang Staf', exact: true }).click()
    if (overlay === 'staff') await page.getByRole('row', { name: /Andi Wijaya/ }).getByRole('link', { name: 'Atur Akses' }).click()
    if (overlay) await page.getByRole('dialog').waitFor()
    await page.screenshot({ path: resolve(output, `${name}.png`), animations: 'disabled', fullPage: false })
    results.push({ name, viewport, route, overlay, errors, horizontalOverflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) })
    await context.close()
  }
} finally { await browser.close() }
await writeFile(resolve(output, 'capture-results.json'), JSON.stringify(results, null, 2))
console.log(JSON.stringify(results, null, 2))
if (results.some(result => result.errors.length || result.horizontalOverflow)) process.exitCode = 1
