import { useId, useState } from 'react'
import { type PosData, type StoreScope } from '../../application/contracts'
import { posCopy } from '../../copy/pos'
import { Badge, Button, LinkButton, Missing, Notice, Page, Panel, rupiah, Select, workspace } from '../ui'
import { POSShiftTopBar } from './PosShiftTopBar'

export function ReturnReviewScreen({
  data,
  scope,
  saleId,
}: Readonly<{
  data: PosData
  scope: StoreScope
  saleId: string
}>) {
  const itemSelectId = useId()
  const sale = data.sales.find((item) => item.id === saleId)
  const existingReturn = data.returns.find((item) => item.saleId === saleId)

  const defaultProductId = existingReturn?.productId ?? sale?.items[0]?.productId ?? ''
  const [selectedProductId, setSelectedProductId] = useState(defaultProductId)
  const [qty, setQty] = useState(existingReturn?.qty ?? 1)
  const [disposition, setDisposition] = useState<'Layak Jual Kembali' | 'Barang Rusak / Tidak Layak Jual'>(
    existingReturn?.disposition ?? 'Barang Rusak / Tidak Layak Jual',
  )
  const [reason, setReason] = useState(existingReturn?.reason ?? '')

  if (!sale) {
    return <Missing back={workspace(scope.storeId, 'pos/sales')} label={posCopy.success.backToHistory} />
  }

  const activeLine = sale.items.find((item) => item.productId === selectedProductId) ?? sale.items[0]
  const safeQty = Math.min(Math.max(1, qty), activeLine.qty)
  const estimatedRefund = activeLine.unitPrice * safeQty

  return (
    <div className="pos-page">
      <POSShiftTopBar data={data} scope={scope} activeMode="other" />

      <Page
        title={posCopy.returnReview.title(sale.id)}
        actions={
          <LinkButton to={workspace(scope.storeId, `pos/sales/${sale.id}`)}>
            {posCopy.returnReview.backToReceipt}
          </LinkButton>
        }
      >
        <Notice tone="warning">
          <strong>{posCopy.returnReview.policyBannerTitle}</strong>
          <p>{posCopy.returnReview.policyBannerBody}</p>
        </Notice>

        <div className="feature-split">
          <Panel
            title={posCopy.returnReview.itemSectionTitle}
            actions={<Badge tone="warning">{posCopy.returnReview.statusBadge}</Badge>}
          >
            <div className="feature-record">
              <span>{posCopy.returnReview.requestRefLabel}</span>
              <strong className="rp-mono">
                {existingReturn ? existingReturn.id : posCopy.returnReview.newRequestLabel}
              </strong>
            </div>

            <div className="rp-field">
              <label htmlFor={itemSelectId}>{posCopy.returnReview.selectItemLabel}</label>
              <Select
                id={itemSelectId}
                className="feature-input"
                aria-label={posCopy.returnReview.selectItemLabel}
                value={activeLine.productId}
                onChange={(productId) => {
                  setSelectedProductId(productId)
                  setQty(1)
                }}
                options={sale.items.map((item) => ({
                  value: item.productId,
                  label: `${item.name} (${item.qty} ${item.unit} · ${rupiah(item.unitPrice)})`,
                }))}
              />
            </div>

            <label className="rp-field">
              {posCopy.returnReview.qtyLabel(activeLine.qty, activeLine.unit)}
              <input
                className="feature-input rp-numeric"
                type="number"
                min={1}
                max={activeLine.qty}
                value={safeQty}
                onChange={(event) => setQty(Number.parseInt(event.currentTarget.value || '1', 10))}
              />
            </label>

            <div className="feature-stack" role="radiogroup" aria-label={posCopy.returnReview.dispositionTitle}>
              <h3>{posCopy.returnReview.dispositionTitle}</h3>
              <label
                className={`pos-select-card ${disposition === 'Layak Jual Kembali' ? 'pos-select-card--active' : ''}`}
              >
                <div className="feature-toolbar">
                  <input
                    type="radio"
                    name="return-disposition"
                    checked={disposition === 'Layak Jual Kembali'}
                    onChange={() => setDisposition('Layak Jual Kembali')}
                  />
                  <strong>{posCopy.returnReview.dispositionResellable}</strong>
                </div>
                <small className="feature-muted">{posCopy.returnReview.dispositionResellableDesc}</small>
              </label>

              <label
                className={`pos-select-card ${disposition === 'Barang Rusak / Tidak Layak Jual' ? 'pos-select-card--active' : ''}`}
              >
                <div className="feature-toolbar">
                  <input
                    type="radio"
                    name="return-disposition"
                    checked={disposition === 'Barang Rusak / Tidak Layak Jual'}
                    onChange={() => setDisposition('Barang Rusak / Tidak Layak Jual')}
                  />
                  <strong>{posCopy.returnReview.dispositionDamaged}</strong>
                </div>
                <small className="feature-muted">{posCopy.returnReview.dispositionDamagedDesc}</small>
              </label>
            </div>

            <label className="rp-field">
              {posCopy.returnReview.reasonLabel}
              <textarea
                className="feature-input"
                value={reason}
                placeholder={posCopy.returnReview.reasonPlaceholder}
                onChange={(event) => setReason(event.currentTarget.value)}
              />
            </label>
          </Panel>

          <Panel title={posCopy.returnReview.impactTitle}>
            <div className="pos-recon-list">
              <div className="pos-recon-row">
                <span>{posCopy.returnReview.refundEstimateLabel}</span>
                <strong>{rupiah(estimatedRefund)}</strong>
              </div>
              <div className="pos-recon-row">
                <span>{posCopy.returnReview.sellableImpactLabel}</span>
                <strong>
                  {disposition === 'Layak Jual Kembali' ? `+${safeQty} ${activeLine.unit}` : `0 ${activeLine.unit}`}
                </strong>
              </div>
              <div className="pos-recon-row">
                <span>{posCopy.returnReview.damagedImpactLabel}</span>
                <strong>
                  {disposition === 'Barang Rusak / Tidak Layak Jual'
                    ? `+${safeQty} ${activeLine.unit}`
                    : `0 ${activeLine.unit}`}
                </strong>
              </div>
            </div>

            <Button primary disabled>
              {posCopy.returnReview.approveLockedCta}
            </Button>
            <small className="feature-muted">{posCopy.returnReview.approveLockedHint}</small>
          </Panel>
        </div>
      </Page>
    </div>
  )
}

