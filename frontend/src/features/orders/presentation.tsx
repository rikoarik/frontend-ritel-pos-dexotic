import { Link } from 'react-router-dom'
import {
  type OnlineOrder,
  type OnlineOrderStatus,
  type OrdersData,
  type WorkspaceScreenProps,
} from '../../application/contracts'
import { ordersCopy } from '../../copy/orders'
import { Badge, workspace } from '../ui'

export type OrdersContext = WorkspaceScreenProps & { data: OrdersData; refresh: () => void }

export const orderPath = (storeId: string, orderId: string) => workspace(storeId, `orders/${encodeURIComponent(orderId)}`)

export const preparePath = (storeId: string, orderId: string) => workspace(storeId, `orders/${encodeURIComponent(orderId)}/prepare`)

export const posPickupPath = (storeId: string, orderId?: string) =>
  orderId ? workspace(storeId, `pos/pickup/${encodeURIComponent(orderId)}`) : workspace(storeId, 'pos/pickup')

export const posReceiptPath = (storeId: string, receiptId: string) => workspace(storeId, `pos/sales/${encodeURIComponent(receiptId)}`)

function statusTone(status: OnlineOrderStatus): 'info' | 'warning' | 'success' | 'danger' | 'neutral' {
  if (status === 'NEW') return 'info'
  if (status === 'PREPARING') return 'warning'
  if (status === 'READY') return 'success'
  if (status === 'COMPLETED') return 'success'
  if (status === 'EXPIRED') return 'danger'
  return 'neutral'
}

export function StatusPill({ status }: Readonly<{ status: OnlineOrderStatus }>) {
  return <Badge tone={statusTone(status)}>{ordersCopy.statusLabels[status]}</Badge>
}

export function PaymentPill({ status }: Readonly<{ status: OnlineOrder['paymentStatus'] }>) {
  return <Badge tone={status === 'Lunas' ? 'success' : 'warning'}>{status}</Badge>
}

export function totalUnits(order: OnlineOrder): number {
  return order.items.reduce((sum, item) => sum + item.qty, 0)
}

export function queueCounts(orders: readonly OnlineOrder[]) {
  return {
    all: orders.length,
    incoming: orders.filter((order) => order.status === 'NEW').length,
    preparing: orders.filter((order) => order.status === 'PREPARING').length,
    ready: orders.filter((order) => order.status === 'READY').length,
    completed: orders.filter((order) => order.status === 'COMPLETED').length,
    closed: orders.filter((order) => order.status === 'CANCELLED' || order.status === 'EXPIRED').length,
  }
}

export function matchesTab(order: OnlineOrder, tab: string): boolean {
  const [all, incoming, preparing, ready, completed, closed] = ordersCopy.queue.filterTabValues
  if (tab === all || tab.startsWith(`${all} (`)) return true
  if (tab === incoming || tab.startsWith(`${incoming} (`)) return order.status === 'NEW'
  if (tab === preparing || tab.startsWith(`${preparing} (`)) return order.status === 'PREPARING'
  if (tab === ready || tab.startsWith(`${ready} (`)) return order.status === 'READY'
  if (tab === completed || tab.startsWith(`${completed} (`)) return order.status === 'COMPLETED'
  if (tab === closed || tab.startsWith(`${closed} (`) || tab === 'Batal / Kedaluwarsa') return order.status === 'CANCELLED' || order.status === 'EXPIRED'
  return true
}

export function Breadcrumb({ items }: Readonly<{ items: readonly { label: string; to?: string }[] }>) {
  return (
    <nav className="feature-breadcrumb" aria-label={ordersCopy.breadcrumbAria}>
      {items.map((item, index) => (
        <span key={item.label} className="feature-actions">
          {index > 0 && <span aria-hidden="true">›</span>}
          {item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
        </span>
      ))}
    </nav>
  )
}

