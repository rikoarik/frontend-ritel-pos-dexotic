import type { StaffRole } from './contracts'

export type WorkspaceArea = 'admin' | 'reports' | 'settings' | 'crm' | 'pos' | 'orders' | 'inventory' | 'suppliers' | 'account'

const adminSections = new Set([
  'overview', 'notifications', 'settings/store', 'settings/organization',
  'settings/team', 'settings/roles', 'settings/activity', 'approvals',
])

const posPattern = /^pos(?:\/(?:shift(?:\/open|\/close)?|pickup(?:\/[^/]+)?|sales(?:\/[^/]+(?:\/success|\/return)?)?|shifts\/[^/]+))?$/
const ordersPattern = /^orders(?:\/[^/]+(?:\/prepare)?)?$/
const inventoryPattern = /^(?:products(?:\/(?:new|categories|units|[^/]+))?|inventory(?:\/(?:ledger|low-stock|damaged|stocktakes(?:\/(?:new|[^/]+))?|[^/]+))?)$/
const supplierPattern = /^(?:suppliers(?:\/(?:new|[^/]+(?:\/edit)?))?|receipts(?:\/(?:new|[^/]+))?|supplier-returns(?:\/(?:new|[^/]+))?)$/
const reportsPattern = /^reports(?:\/(?:sales|shifts|inventory|products|returns|customers|receiving|stores|trends|stock-movements))?$/
const fe08SettingsPattern = /^(?:settings(?:\/(?:pos|policies|membership|notifications|chat))?|audit(?:\/[^/]+)?)$/

export function getWorkspaceArea(section: string): WorkspaceArea | undefined {
  if (section === 'mobile-hub') return 'account'
  if (section === 'account') return 'account'
  if (section === 'account/security') return 'account'
  if (adminSections.has(section) || /^(settings\/team|approvals)\/[^/]+$/.test(section)) return 'admin'
  if (reportsPattern.test(section)) return 'reports'
  if (fe08SettingsPattern.test(section)) return 'settings'
  if (/^(customers|complaints|members)(\/[^/]+)?$|^members\/requests\/[^/]+$/.test(section)) return 'crm'
  if (supplierPattern.test(section)) return 'suppliers'
  if (posPattern.test(section)) return 'pos'
  if (ordersPattern.test(section)) return 'orders'
  if (inventoryPattern.test(section)) return 'inventory'
}

export function canOpenArea(role: StaffRole, area: WorkspaceArea): boolean {
  if (role === 'superadmin') return false
  if (area === 'account') return true
  if (role === 'admin') return area === 'admin' || area === 'reports' || area === 'settings' || area === 'pos' || area === 'orders' || area === 'inventory' || area === 'suppliers'
  if (role === 'crm') return area === 'crm'
  if (role === 'cashier') return area === 'pos' || area === 'orders'
  if (role === 'operations') return area === 'orders' || area === 'inventory' || area === 'suppliers'
  return false
}

export function workspaceHome(role: StaffRole, storeId: string): string {
  const section = role === 'admin'
    ? 'overview'
    : role === 'crm'
      ? 'customers'
      : role === 'cashier'
        ? 'pos'
        : role === 'operations'
          ? 'orders'
          : 'account'
  return `/workspace/${encodeURIComponent(storeId)}/${section}`
}

export function safeReturnPath(path: unknown, role: StaffRole): string | undefined {
  if (typeof path !== 'string' || /[\\?#]|%2e|%2f|%5c/i.test(path)) return
  if (path.split('/').some((segment) => segment === '.' || segment === '..')) return
  const platformPath = /^\/platform(?:\/[^/]+)*\/?$/.test(path)
  const workspacePath = /^\/workspace\/[^/]+(?:\/[^/]+)*\/?$/.test(path)
  if ((role === 'superadmin' && platformPath) || (role !== 'superadmin' && workspacePath)) return path
}
