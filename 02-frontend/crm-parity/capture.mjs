// CRM parity capture: before/after states across UX-03 screens.
// Usage: node 02-frontend/crm-parity/capture.mjs before|after|closure
// Requires a dev/mock-preview server (default http://127.0.0.1:4187).
import { chromium } from '../../frontend/node_modules/playwright/index.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const phase = ['before', 'after', 'closure'].includes(process.argv[2]) ? process.argv[2] : 'before'
const base = process.env.CRM_BASE ?? 'http://127.0.0.1:4187'
const workspace = '/workspace/harapan-pusat'
const root = resolve(import.meta.dirname)
const customersDir = resolve(root, 'customers', phase)
const membersDir = resolve(root, 'members', phase)
const relationsDir = resolve(root, 'relations', phase)
await Promise.all([mkdir(customersDir, { recursive: true }), mkdir(membersDir, { recursive: true }), mkdir(relationsDir, { recursive: true })])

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
  await page.getByLabel('Email').fill('dewi@harapan.test')
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await page.locator('h1').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
}

async function shot(page, dir, name, errors) {
  await page.screenshot({ path: resolve(dir, `${name}.png`), animations: 'disabled', fullPage: false })
  results.push({
    name,
    viewport: page.viewportSize(),
    errors: [...errors],
    horizontalOverflow: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
  })
}

async function run({ name, route, width = 1440, height = 900, dir = customersDir, action }) {
  const { context, page, errors } = await session(width, height)
  await signIn(page, route)
  if (action) await action(page)
  await shot(page, dir, name, errors)
  await context.close()
}

// Customer management
await run({ name: '01-overview', route: 'customers', dir: customersDir })
await run({
  name: '01-directory', route: 'customers', dir: customersDir,
  action: async page => { await page.getByRole('button', { name: /Direktori Pelanggan/ }).click() },
})
await run({
  name: '03-edit-dialog', route: 'customers/ahmad-fauzi', dir: customersDir,
  action: async page => {
    await page.getByRole('button', { name: 'Edit Profil' }).click()
    await page.getByRole('dialog').waitFor()
  },
})
await run({ name: '02-profile', route: 'customers/ahmad-fauzi', dir: customersDir })
await run({
  name: '02-profile-membership', route: 'customers/sri-wahyuni', dir: customersDir,
  action: async page => { await page.getByRole('button', { name: /Keanggotaan & Harga/ }).click() },
})
await run({
  name: '05-conversations', route: 'customers/sri-wahyuni', dir: customersDir,
  action: async page => { await page.getByRole('button', { name: /Percakapan Bantuan/ }).click() },
})
await run({ name: '01-directory-1280', route: 'customers', width: 1280, height: 800, dir: customersDir, action: async page => {
  await page.getByRole('button', { name: /Direktori Pelanggan/ }).click()
} })
await run({ name: '01-directory-mobile', route: 'customers', width: 390, height: 844, dir: customersDir, action: async page => {
  await page.getByRole('button', { name: /Direktori Pelanggan/ }).click()
} })
await run({ name: '02-profile-mobile', route: 'customers/ahmad-fauzi', width: 390, height: 844, dir: customersDir })
await run({ name: '03-edit-dialog-mobile', route: 'customers/ahmad-fauzi', width: 390, height: 844, dir: customersDir, action: async page => {
  await page.getByRole('button', { name: 'Edit Profil' }).click()
  await page.getByRole('dialog').waitFor()
} })

// Membership
await run({ name: '06-members', route: 'members', dir: membersDir })
await run({ name: '07-requests', route: 'members/requests', dir: membersDir })
await run({ name: '08-review', route: 'members/requests/ANG-2026-0148', dir: membersDir })
await run({ name: '09-member-detail', route: 'members/KSU-ANG-0019', dir: membersDir })
await run({
  name: '09-revoke-dialog', route: 'members/KSU-ANG-0019', dir: membersDir,
  action: async page => {
    const trigger = page.getByRole('button', { name: /Tinjau Pencabutan|Cabut Status Anggota/ })
    if (await trigger.count() && await trigger.first().isEnabled()) {
      await trigger.first().click()
      const dialog = page.getByRole('dialog')
      if (await dialog.count()) await dialog.waitFor()
    }
  },
})
await run({ name: '06-members-768', route: 'members', width: 768, height: 1024, dir: membersDir })
await run({ name: '08-review-1024', route: 'members/requests/ANG-2026-0148', width: 1024, height: 768, dir: membersDir })
await run({ name: '08-review-mobile', route: 'members/requests/ANG-2026-0148', width: 360, height: 800, dir: membersDir })

// Customer relations
await run({ name: '10-complaints', route: 'complaints', dir: relationsDir })
await run({ name: '11-complaint-detail', route: 'complaints/KLH-2026-042', dir: relationsDir })
await run({ name: '12-followup-sheet', route: 'complaints/KLH-2026-042', width: 430, height: 932, dir: relationsDir, action: async page => {
  const trigger = page.getByRole('button', { name: 'Catat Tindak Lanjut', exact: true })
  if (await trigger.count() && await trigger.first().isEnabled()) {
    await trigger.first().click()
    await page.waitForTimeout(200)
  }
} })
await run({ name: '11-complaint-detail-mobile', route: 'complaints/KLH-2026-042', width: 390, height: 844, dir: relationsDir })

await browser.close()
await writeFile(resolve(root, `${phase}-capture-results.json`), `${JSON.stringify(results, null, 2)}\n`)
const failures = results.filter(result => result.errors.length || result.horizontalOverflow)
console.log(`${phase}: ${results.length} states captured; ${failures.length} failures`)
if (failures.length) {
  console.log(JSON.stringify(failures, null, 2))
  process.exitCode = 1
}
