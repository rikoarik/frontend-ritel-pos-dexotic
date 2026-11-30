import type { NavItem } from '../design'
import type { Session } from '../application/contracts'
import { commonCopy } from '../copy'

export const platformLinks: NavItem[] = [
  { label: commonCopy.navLabels.overview, to: '/platform', group: commonCopy.navGroups.main, end: true },
  { label: commonCopy.navLabels.platformAnalytics, to: '/platform/analytics', group: commonCopy.navGroups.main },
  { label: commonCopy.navLabels.organizations, to: '/platform/organizations', group: commonCopy.navGroups.orgAndUsers },
  { label: commonCopy.navLabels.stores, to: '/platform/stores', group: commonCopy.navGroups.orgAndUsers },
  {
    label: commonCopy.navLabels.usersAndAccess,
    to: '/platform/access',
    group: commonCopy.navGroups.orgAndUsers,
    activePrefixes: ['/platform/access', '/platform/users'],
  },
  {
    label: commonCopy.navLabels.featuresAndAi,
    to: '/platform/features',
    group: commonCopy.navGroups.featuresAiAndSupport,
    activePrefixes: ['/platform/features', '/platform/ai'],
  },
  { label: commonCopy.navLabels.supportCenter, to: '/platform/support', group: commonCopy.navGroups.featuresAiAndSupport },
  { label: commonCopy.navLabels.announcements, to: '/platform/announcements', group: commonCopy.navGroups.featuresAiAndSupport },
  { label: commonCopy.navLabels.systemHealth, to: '/platform/health', group: commonCopy.navGroups.securityAndSystem },
  {
    label: commonCopy.navLabels.securityAndAudit,
    to: '/platform/audit',
    group: commonCopy.navGroups.securityAndSystem,
    activePrefixes: ['/platform/audit', '/platform/security'],
  },
  { label: commonCopy.navLabels.globalSettings, to: '/platform/settings', group: commonCopy.navGroups.securityAndSystem },
]

export const platformMobileLinks: NavItem[] = [
  { label: commonCopy.navLabels.overview, to: '/platform', end: true },
  { label: commonCopy.navLabels.organizations, to: '/platform/organizations' },
  { label: commonCopy.navLabels.usersShort, to: '/platform/users' },
  { label: commonCopy.navLabels.helpShort, to: '/platform/support' },
]

export function accountLabel(session: Session) {
  return { name: session.name, role: session.roleLabel }
}

export function getWorkspaceLinks(session: Session, base: string): NavItem[] {
  const account = { label: commonCopy.navLabels.account, to: `${base}/account` }
  if (session.role === 'admin') {
    return [
      { label: commonCopy.navLabels.overview, to: `${base}/overview`, group: commonCopy.navGroups.main },
      { label: commonCopy.navLabels.hub, to: `${base}/mobile-hub`, group: commonCopy.navGroups.main },
      { label: commonCopy.navLabels.approvals, to: `${base}/approvals`, group: commonCopy.navGroups.main },
      { label: commonCopy.navLabels.pos, to: `${base}/pos`, group: commonCopy.navGroups.operations, activePrefixes: [`${base}/pos`] },
      { label: commonCopy.navLabels.orders, to: `${base}/orders`, group: commonCopy.navGroups.operations, activePrefixes: [`${base}/orders`] },
      {
        label: commonCopy.navLabels.productsAndStock,
        to: `${base}/products`,
        group: commonCopy.navGroups.operations,
        activePrefixes: [`${base}/products`, `${base}/inventory`],
      },
      { label: commonCopy.navLabels.suppliers, to: `${base}/suppliers`, group: commonCopy.navGroups.operations, activePrefixes: [`${base}/suppliers`, `${base}/receipts`, `${base}/supplier-returns`] },
      { label: commonCopy.navLabels.reports, to: `${base}/reports`, group: commonCopy.navGroups.reportsAndControl, activePrefixes: [`${base}/reports`] },
      {
        label: commonCopy.navLabels.settings,
        to: `${base}/settings/store`,
        group: commonCopy.navGroups.reportsAndControl,
        activePrefixes: [`${base}/settings`, `${base}/audit`],
      },
      account,
    ]
  }
  if (session.role === 'cashier') {
    return [
      { label: commonCopy.navLabels.pos, to: `${base}/pos`, group: commonCopy.navGroups.operations, end: true },
      { label: commonCopy.navLabels.pickup, to: `${base}/pos/pickup`, group: commonCopy.navGroups.operations, activePrefixes: [`${base}/pos/pickup`] },
      {
        label: commonCopy.navLabels.posHistory,
        to: `${base}/pos/sales`,
        group: commonCopy.navGroups.operations,
        activePrefixes: [`${base}/pos/sales`, `${base}/pos/shift`],
      },
      { label: commonCopy.navLabels.orders, to: `${base}/orders`, group: commonCopy.navGroups.operations, activePrefixes: [`${base}/orders`] },
      account,
    ]
  }
  if (session.role === 'operations') {
    return [
      { label: commonCopy.navLabels.orders, to: `${base}/orders`, group: commonCopy.navGroups.operations, activePrefixes: [`${base}/orders`] },
      { label: commonCopy.navLabels.productsAndStock, to: `${base}/products`, group: commonCopy.navGroups.operations, activePrefixes: [`${base}/products`] },
      { label: commonCopy.navLabels.inventoryBalances, to: `${base}/inventory`, group: commonCopy.navGroups.operations, end: true },
      { label: commonCopy.navLabels.stocktakes, to: `${base}/inventory/stocktakes`, group: commonCopy.navGroups.operations, activePrefixes: [`${base}/inventory/stocktakes`] },
      { label: commonCopy.navLabels.suppliers, to: `${base}/suppliers`, group: commonCopy.navGroups.operations, activePrefixes: [`${base}/suppliers`, `${base}/receipts`, `${base}/supplier-returns`] },
      account,
    ]
  }
  if (session.role === 'crm') {
    return [
      { label: commonCopy.navLabels.customers, to: `${base}/customers`, group: commonCopy.navGroups.customersAndMembers },
      { label: commonCopy.navLabels.members, to: `${base}/members`, group: commonCopy.navGroups.customersAndMembers },
      { label: commonCopy.navLabels.complaints, to: `${base}/complaints`, group: commonCopy.navGroups.customersAndMembers },
      account,
    ]
  }
  return [account]
}

