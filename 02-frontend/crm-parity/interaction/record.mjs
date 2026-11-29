// CRM interaction evidence only. Requires an already-running, frozen mock-preview at CRM_BASE.
// Example: CRM_BASE=http://127.0.0.1:4187 node 02-frontend/crm-parity/interaction/record.mjs
// Does not build, start a server, alter source pages, or approve visual/Figma parity.
import { chromium } from '../../../frontend/node_modules/playwright/index.mjs'
import { expect } from '../../../frontend/node_modules/@playwright/test/index.mjs'
import { mkdir, rename, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const rawBase = process.env.CRM_BASE
if (!rawBase) throw new Error('Set CRM_BASE to an existing, frozen mock-preview URL; no server will be started.')
const baseURL = new URL(rawBase)
if (!['http:', 'https:'].includes(baseURL.protocol)) throw new Error('CRM_BASE must be an HTTP(S) URL.')
const base = baseURL.href.replace(/\/$/, '')
const response = await fetch(base, { signal: AbortSignal.timeout(5000) })
if (!response.ok) throw new Error(`CRM_BASE unavailable: ${response.status} ${base}`)

const output = resolve(import.meta.dirname)
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ headless: true })
const results = []
const workspace = '/workspace/harapan-pusat'
const desktop = { width: 1440, height: 900 }
const mobile = { width: 390, height: 844 }

async function signIn(page, route) {
  await page.goto(`${base}${workspace}/${route}`)
  await page.getByLabel('Email').fill('dewi@harapan.test')
  await page.getByLabel('Kata sandi', { exact: true }).fill('Ritel-Demo-2026')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
}

async function hold(page) {
  // Only makes successive states visible in the recording; never drives application completion.
  await page.waitForTimeout(270)
}

async function run(name, viewport, reducedMotion, route, flow) {
  const label = `${name}-${reducedMotion === 'reduce' ? 'reduced' : 'normal'}`
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion, recordVideo: { dir: output, size: viewport } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  const result = { label, viewport, preference: reducedMotion, route, status: 'failed', checks: [], errors, video: null }
  results.push(result)
  const check = async (description, assertion) => {
    await assertion()
    result.checks.push(description)
  }
  try {
    await signIn(page, route)
    await check('motion preference and shared token reflect browser setting', async () => {
      const motion = await page.evaluate(() => {
        const toMs = (value) => {
          const parsed = Number.parseFloat(value)
          return value?.endsWith('ms') ? parsed : parsed * 1000
        }
        return {
          reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
          enterMs: toMs(getComputedStyle(document.documentElement).getPropertyValue('--rp-motion-enter')),
        }
      })
      result.motion = motion
      expect(motion.reduced).toBe(reducedMotion === 'reduce')
      expect(motion.enterMs).toBeGreaterThanOrEqual(0)
      if (reducedMotion === 'reduce') expect(motion.enterMs).toBeLessThan(1)
      else expect(motion.enterMs).toBeGreaterThan(1)
    })
    await flow(page, check, result)
    await check('no horizontal document overflow', async () => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    })
    await check('no browser page/console errors', async () => { expect(errors).toEqual([]) })
    result.status = 'passed'
  } catch (error) {
    result.failure = error instanceof Error ? error.stack ?? error.message : String(error)
  } finally {
    const video = page.video()
    await context.close()
    if (video) {
      try {
        const filename = `${label}.webm`
        await rename(await video.path(), resolve(output, filename))
        result.video = filename
      } catch (error) {
        result.videoError = String(error)
        result.status = 'failed'
      }
    }
  }
}

const flows = [
  {
    name: '01-directory-filter', viewport: desktop, route: 'customers',
    flow: async (page, check) => {
      await page.getByRole('button', { name: 'Direktori Pelanggan' }).click()
      await check('directory tab and initial customer count', async () => {
        await expect(page.getByText('Menampilkan 5 dari 5 pelanggan')).toBeVisible()
      })
      const search = page.getByRole('searchbox', { name: 'Cari nama, kontak tersamarkan, atau buku induk' })
      await search.fill('TidakAdaPelanggan')
      await check('empty feedback follows unmatched search', async () => {
        await expect(page.getByText('Tidak ada pelanggan yang cocok.')).toBeVisible()
        await expect(page.getByText('Menampilkan 0 dari 5 pelanggan')).toBeVisible()
      })
      await hold(page)
      await page.getByRole('button', { name: 'Reset Filter' }).click()
      await check('reset restores directory results', async () => {
        await expect(search).toHaveValue('')
        await expect(page.getByText('Menampilkan 5 dari 5 pelanggan')).toBeVisible()
      })
      await hold(page)
    },
  },
  {
    name: '02-profile-navigation', viewport: desktop, route: 'customers',
    flow: async (page, check) => {
      await page.getByRole('button', { name: 'Direktori Pelanggan' }).click()
      await page.getByRole('searchbox').fill('Fauzi')
      await check('search narrows to linked customer', async () => {
        await expect(page.getByRole('link', { name: 'Detail Bapak Ahmad Fauzi' })).toBeVisible()
        await expect(page.getByText('Ibu Sri Wahyuni')).toHaveCount(0)
      })
      await hold(page)
      await page.getByRole('link', { name: 'Detail Bapak Ahmad Fauzi' }).click()
      await check('detail navigation shows authoritative linked order amounts', async () => {
        await expect(page).toHaveURL(/\/customers\/ahmad-fauzi$/)
        await expect(page.getByRole('heading', { name: 'Bapak Ahmad Fauzi' })).toBeVisible()
        await expect(page.getByText('ORD-2026-0211').first()).toBeVisible()
        await expect(page.getByText('Rp 512.000')).toBeVisible()
      })
      await hold(page)
      await page.getByRole('button', { name: 'Keluhan & Catatan' }).click()
      await check('profile tab responds to navigation', async () => {
        await expect(page.getByText('Catatan Layanan Gerai', { exact: true })).toBeVisible()
      })
      await hold(page)
    },
  },
  {
    name: '03-edit-dialog', viewport: desktop, route: 'customers/ahmad-fauzi',
    flow: async (page, check) => {
      const edit = page.getByRole('button', { name: 'Edit Profil' })
      await edit.click()
      const dialog = page.getByRole('dialog', { name: 'Edit Profil Pelanggan' })
      await check('native modal opens with focus inside', async () => {
        await expect(dialog).toBeVisible()
        expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true)
      })
      await hold(page)
      await page.keyboard.press('Escape')
      await check('Escape closes dialog and restores trigger focus', async () => {
        await expect(dialog).not.toBeVisible()
        await expect(edit).toBeFocused()
      })
      await edit.click()
      const marker = 'Bukti interaksi CRM - internal'
      await dialog.getByLabel('Catatan layanan internal').fill(marker)
      await dialog.getByLabel('Alasan perubahan').fill('Pembaruan catatan layanan')
      await hold(page)
      await dialog.getByRole('button', { name: 'Simpan Perubahan' }).click()
      await check('save returns focus and announces success after adapter result', async () => {
        await expect(dialog).not.toBeVisible()
        await expect(edit).toBeFocused()
        await expect(page.getByText('Profil pelanggan tersimpan.')).toBeVisible()
      })
      await edit.click()
      await check('saved internal note persists in this isolated mock session', async () => {
        await expect(dialog.getByLabel('Catatan layanan internal')).toHaveValue(marker)
      })
      await dialog.getByRole('button', { name: 'Tutup', exact: true }).click()
      await expect(edit).toBeFocused()
      await hold(page)
    },
  },
  {
    name: '04-transcript-reader', viewport: desktop, route: 'customers/sri-wahyuni',
    flow: async (page, check) => {
      await page.getByRole('button', { name: 'Percakapan Bantuan' }).click()
      const linked = page.getByRole('row').filter({ hasText: 'SES-904' })
      const masked = page.getByRole('row').filter({ hasText: 'SES-881' })
      await check('unlinked session stays masked and cannot open a transcript', async () => {
        await expect(masked).toContainText('Disamarkan')
        await expect(masked.getByRole('button', { name: 'Baca Transkrip' })).toHaveCount(0)
      })
      await hold(page)
      await linked.getByRole('button', { name: 'Baca Transkrip' }).click()
      await check('linked read-only transcript opens with complaint link', async () => {
        await expect(page.getByRole('heading', { name: 'Transkrip Sesi SES-904' })).toBeVisible()
        await expect(page.getByText(/Halo, saya ingin memastikan kondisi kemasan beras/)).toBeVisible()
        await expect(page.getByRole('link', { name: 'Buka Keluhan' })).toHaveAttribute('href', `${workspace}/complaints/KLH-2026-042`)
      })
      await hold(page)
      await page.getByRole('button', { name: 'Tutup', exact: true }).click()
      await check('reader closes without exposing masked chat', async () => {
        await expect(page.getByRole('heading', { name: 'Transkrip Sesi SES-904' })).toHaveCount(0)
        await expect(masked).toContainText('Disamarkan')
      })
      await hold(page)
    },
  },
  {
    name: '05-mobile-complaint-sheet', viewport: mobile, route: 'complaints/KLH-2026-042',
    flow: async (page, check, result) => {
      const trigger = page.getByRole('button', { name: 'Catat Tindak Lanjut', exact: true })
      const status = await page.getByLabel('Status Keluhan').inputValue()
      await trigger.click()
      const sheet = page.getByRole('dialog', { name: 'Catat Tindak Lanjut · KLH-2026-042' })
      await check('sheet owns focus and retains body scroll lock', async () => {
        await expect(sheet).toBeVisible()
        expect(await sheet.evaluate((element) => element.contains(document.activeElement))).toBe(true)
        await expect(page.locator('body')).toHaveCSS('overflow', 'hidden')
      })
      result.sheetAnimation = await sheet.locator('.crm-followup-panel').evaluate((element) => {
        const toMs = (value) => {
          const parsed = Number.parseFloat(value)
          return value?.includes('ms') ? parsed : parsed * 1000
        }
        return {
          name: getComputedStyle(element).animationName,
          durationMs: toMs(getComputedStyle(element).animationDuration),
        }
      })
      await check('sheet uses motion token for the selected preference', async () => {
        expect(result.sheetAnimation.name).toBe('crm-sheet-enter')
        if (result.preference === 'reduce') expect(result.sheetAnimation.durationMs).toBeLessThan(1)
        else expect(result.sheetAnimation.durationMs).toBeGreaterThan(1)
      })
      await hold(page)
      await page.keyboard.press('Escape')
      await check('Escape restores focus and releases scroll lock', async () => {
        await expect(sheet).toHaveCount(0)
        await expect(trigger).toBeFocused()
        await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
      })
      await trigger.click()
      const marker = 'Tindak lanjut bukti CRM - internal'
      await sheet.getByLabel('Catatan Internal', { exact: true }).fill(marker)
      await hold(page)
      await sheet.getByRole('button', { name: 'Simpan Tindak Lanjut' }).click()
      await check('saved note is visibly internal; complaint status unchanged', async () => {
        await expect(sheet).toHaveCount(0)
        await expect(page.getByText('Tindak lanjut tersimpan.')).toBeVisible()
        await expect(page.getByRole('listitem').filter({ hasText: marker })).toContainText('Catatan Internal · Tersembunyi')
        await expect(page.getByLabel('Status Keluhan')).toHaveValue(status)
      })
      await hold(page)
    },
  },
]

try {
  for (const flow of flows) {
    for (const preference of ['no-preference', 'reduce']) {
      await run(flow.name, flow.viewport, preference, flow.route, flow.flow)
    }
  }
} finally {
  await browser.close()
  const manifest = {
    base,
    recordedAt: new Date().toISOString(),
    note: 'Mock-preview browser evidence only; screenshots/video do not establish backend security, historical Figma parity, or approval.',
    results,
  }
  await writeFile(resolve(output, 'recording-results.json'), `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(JSON.stringify({ passed: results.filter((item) => item.status === 'passed').length, total: results.length, output, failures: results.filter((item) => item.status !== 'passed').map((item) => ({ label: item.label, failure: item.failure, videoError: item.videoError })) }, null, 2))
  if (results.some((item) => item.status !== 'passed')) process.exitCode = 1
}
