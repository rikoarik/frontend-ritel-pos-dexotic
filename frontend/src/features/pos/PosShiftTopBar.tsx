import { PackageCheck, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { type PosData, type StoreScope } from '../../application/contracts'
import { posCopy } from '../../copy/pos'
import { Button, LinkButton, rupiah, workspace } from '../ui'

export function POSShiftTopBar({
  data,
  scope,
  activeMode,
  onOpenDrafts,
}: Readonly<{
  data: PosData
  scope: StoreScope
  activeMode: 'direct' | 'pickup' | 'other'
  onOpenDrafts?: () => void
}>) {
  const storeId = scope.storeId
  const shift = data.activeShift

  return (
    <header className="pos-topbar" aria-label={posCopy.topBar.ariaLabel}>
      <div className="pos-topbar-brand">
        <span className="pos-topbar-store">{data.store.name}</span>
        {shift ? (
          <Link className="pos-shift-pill" to={workspace(storeId, 'pos/shift')}>
            <span>{posCopy.topBar.shiftLabel(shift.id)}</span>
            <span aria-hidden="true">·</span>
            <span>{posCopy.topBar.shiftPaidSummary(rupiah(shift.paidTotal), shift.paidCount)}</span>
          </Link>
        ) : (
          <Link className="pos-shift-pill pos-shift-pill--inactive" to={workspace(storeId, 'pos/shift/open')}>
            <span>{posCopy.topBar.noActiveShift}</span>
            <span aria-hidden="true">·</span>
            <span>{posCopy.topBar.openShiftCta}</span>
          </Link>
        )}
      </div>

      <nav className="pos-mode-switch" aria-label={posCopy.topBar.modeNavAria}>
        <Link
          className="pos-mode-link"
          to={workspace(storeId, 'pos')}
          aria-current={activeMode === 'direct' ? 'page' : undefined}
        >
          <ShoppingCart size={15} strokeWidth={1.5} aria-hidden="true" />
          <span>{posCopy.topBar.directSaleMode}</span>
        </Link>
        <Link
          className="pos-mode-link"
          to={workspace(storeId, 'pos/pickup')}
          aria-current={activeMode === 'pickup' ? 'page' : undefined}
        >
          <PackageCheck size={15} strokeWidth={1.5} aria-hidden="true" />
          <span>{posCopy.topBar.pickupMode}</span>
        </Link>
      </nav>

      <div className="pos-topbar-links">
        {onOpenDrafts ? (
          <Button onClick={onOpenDrafts}>{posCopy.topBar.draftsLink(data.holdDrafts.length)}</Button>
        ) : (
          <Link
            className="feature-button"
            to={workspace(storeId, 'pos')}
            state={{ openDrafts: true }}
          >
            {posCopy.topBar.draftsLink(data.holdDrafts.length)}
          </Link>
        )}
        <LinkButton to={workspace(storeId, 'pos/sales')}>{posCopy.topBar.historyLink}</LinkButton>
        <LinkButton to={workspace(storeId, 'pos/shift')}>{posCopy.topBar.shiftSummaryLink}</LinkButton>
      </div>
    </header>
  )
}

