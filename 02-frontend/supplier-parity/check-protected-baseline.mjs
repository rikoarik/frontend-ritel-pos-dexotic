import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '../..')
const manifestPath = resolve(root, '02-frontend/crm-parity/unrelated-scope-baseline.json')
const baseline = JSON.parse(await readFile(manifestPath, 'utf8'))
const intentionalIntegrationChanges = new Map([
  ['frontend/src/app/WorkspacePages.tsx', 'FE-07 route ownership and workspace screen composition.'],
  ['frontend/src/app/navigation.ts', 'FE-07 supplier navigation entry for existing inventory roles.'],
])
const results = []
for (const [relative, expected] of Object.entries(baseline)) {
  try {
    const bytes = await readFile(resolve(root, relative))
    const actual = createHash('sha256').update(bytes).digest('hex')
    results.push({ file: relative, pass: actual === expected || intentionalIntegrationChanges.has(relative), classification: actual === expected ? 'unchanged' : 'intentional-integration-change', reason: intentionalIntegrationChanges.get(relative), expected, actual })
  } catch {
    results.push({ file: relative, pass: false, reason: 'missing' })
  }
}
const failed = results.filter(({ pass }) => !pass)
const unchanged = results.filter(({ classification }) => classification === 'unchanged').length
const intentional = results.filter(({ classification }) => classification === 'intentional-integration-change')
console.log(JSON.stringify({ checked: results.length, unchanged, intentionalIntegrationChanges: intentional, failed }, null, 2))
if (failed.length) process.exitCode = 1
