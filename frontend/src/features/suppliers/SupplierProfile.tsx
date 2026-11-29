import { useEffect, useRef, useState } from 'react'
import type { SupplierDirectoryData } from './SupplierDirectory'
import { suppliersCopy as copy } from '../../copy/suppliers'
import { Badge, Button, LinkButton, Page, Panel, Table, workspace } from '../ui'

export function SupplierProfile({ data, supplierId, storeId, onDeactivate }: Readonly<{ data: SupplierDirectoryData; supplierId: string; storeId: string; onDeactivate?: (supplierId: string) => void }>) {
  const [confirming, setConfirming] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (confirming) dialog.current?.showModal()
    else if (dialog.current?.open) dialog.current.close()
  }, [confirming])
  const supplier = data.suppliers.find((item) => item.id === supplierId)
  const back = workspace(storeId, 'suppliers')
  if (!supplier) return <Page title={copy.detail.notFound}><LinkButton to={back}>{copy.detail.back}</LinkButton></Page>
  return <div className="feature-stack supplier-feature">
    <Page title={supplier.name} description={`${copy.detail.title} · ${supplier.code}`} actions={<div className="feature-actions">{data.canManageMaster && <><LinkButton to={workspace(storeId, `suppliers/${supplier.id}/edit`)}>{copy.detail.edit}</LinkButton>{supplier.status === 'Aktif' && <button ref={trigger} type="button" className="feature-button" onClick={() => setConfirming(true)}>{copy.detail.deactivate}</button>}</>}<LinkButton to={back}>{copy.detail.back}</LinkButton></div>}>{null}</Page>
    {!data.canManageMaster && <p className="feature-notice feature-notice--info">{copy.detail.readOnly}</p>}
    <Panel title={copy.detail.operations}><dl className="supplier-profile-grid">
      <div><dt>{copy.detail.code}</dt><dd>{supplier.code}</dd></div>
      <div><dt>{copy.detail.status}</dt><dd><Badge tone={supplier.status === 'Aktif' ? 'success' : 'neutral'}>{supplier.status}</Badge></dd></div>
      <div><dt>{copy.detail.contactName}</dt><dd>{supplier.contactName ?? '—'}</dd></div>
      <div><dt>{copy.detail.phone}</dt><dd>{supplier.phone ?? '—'}</dd></div>
      <div><dt>{copy.detail.email}</dt><dd>{supplier.email ?? '—'}</dd></div>
      <div className="supplier-address"><dt>{copy.detail.address}</dt><dd>{supplier.address ?? '—'}</dd></div>
    </dl></Panel>
    <Panel title={copy.detail.catalog}>
      <Table columns={[copy.detail.product, copy.detail.barcode, copy.detail.unit, copy.detail.sellPrice, copy.detail.cost]} rows={supplier.prices.map((price) => ({ id: price.productId, cells: [<span key="product"><strong>{price.productName}</strong><small className="supplier-sku">{price.sku}</small></span>, price.barcode ?? '—', price.unit, price.sellPrice === undefined ? '—' : `Rp ${new Intl.NumberFormat('id-ID').format(price.sellPrice)}`, data.canViewCost && price.unitCost !== undefined ? `Rp ${new Intl.NumberFormat('id-ID').format(price.unitCost)}` : <span key="masked">{copy.detail.hidden}</span>] }))} />
      {supplier.prices.filter((price) => price.sourceReceipt).map((price) => <div key={`${price.productId}-history`} className="supplier-price-history"><h3>{copy.detail.priceHistory(price.productName)}</h3><Table columns={[copy.detail.history, copy.detail.unit, copy.detail.cost]} rows={[{ id: price.sourceReceipt!, cells: [price.sourceReceipt!, copy.detail.receivedQty(price.receivedQty ?? 0, price.unit), data.canViewCost && price.unitCost !== undefined ? `Rp ${new Intl.NumberFormat('id-ID').format(price.unitCost)}` : copy.detail.hidden] }]} /></div>)}
    </Panel>
    <Panel title={copy.detail.activity}><p>{copy.detail.acceptedCount(supplier.acceptedReceipts, supplier.rejectedReceipts)}</p><p>{copy.detail.history}: {supplier.lastReceipt ?? '—'}</p></Panel>
    <dialog ref={dialog} className="rp-dialog" aria-labelledby="supplier-deactivate-title" onCancel={(event) => { event.preventDefault(); setConfirming(false); trigger.current?.focus() }} onClose={() => { setConfirming(false); trigger.current?.focus() }}>
      <div className="rp-dialog-content"><h2 id="supplier-deactivate-title">{copy.detail.deactivateTitle(supplier.name)}</h2><p>{copy.detail.deactivateDescription}</p><div className="feature-actions"><Button onClick={() => { setConfirming(false); trigger.current?.focus() }}>{copy.detail.cancel}</Button><Button primary onClick={() => { onDeactivate?.(supplier.id); setConfirming(false) }}>{copy.detail.confirmDeactivate}</Button></div></div>
    </dialog>
  </div>
}
