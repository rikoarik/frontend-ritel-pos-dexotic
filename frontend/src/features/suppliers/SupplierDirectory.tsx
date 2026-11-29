import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { StaffRole } from '../../application/contracts'
import { suppliersCopy as copy } from '../../copy/suppliers'
import { Badge, LinkButton, Metrics, Page, Panel, Search, Table, workspace } from '../ui'

export type SupplierRecord = Readonly<{
  id: string
  code: string
  name: string
  contactName?: string
  productSummary?: string
  phone?: string
  email?: string
  address?: string
  status: 'Aktif' | 'Nonaktif'
  lastReceipt?: string
  acceptedReceipts: number
  rejectedReceipts: number
  prices: readonly Readonly<{ productId: string; productName: string; sku: string; barcode?: string; unit: string; sellPrice?: number; unitCost?: number; sourceReceipt?: string; receivedQty?: number }>[]
}>

export type SupplierDirectoryData = Readonly<{
  suppliers: readonly SupplierRecord[]
  draftCount: number
  receiptCount: number
  canManageMaster: boolean
  canViewCost: boolean
}>

export function SupplierDirectory({ data, storeId }: Readonly<{ data: SupplierDirectoryData; storeId: string; role: StaffRole }>) {
  const [query, setQuery] = useState('')
  const normalized = query.trim().toLocaleLowerCase('id')
  const visible = data.suppliers.filter((supplier) => !normalized || [supplier.name, supplier.code, supplier.phone ?? '', supplier.email ?? ''].some((value) => value.toLocaleLowerCase('id').includes(normalized)))
  const to = (route: string) => workspace(storeId, route)
  return <div className="feature-stack supplier-feature">
    <Page title={copy.overview.title} description={copy.overview.description} actions={data.canManageMaster ? <LinkButton to={to('suppliers/new')} primary>{copy.overview.add}</LinkButton> : undefined}>{null}</Page>
    <Metrics items={[
      { label: copy.overview.active, value: data.suppliers.filter((item) => item.status === 'Aktif').length },
      { label: copy.overview.receiving, value: data.receiptCount },
      { label: copy.overview.drafts, value: data.draftCount },
    ]} />
    <Panel title={copy.overview.directory}>
      <div className="supplier-toolbar"><Search value={query} onChange={setQuery} label={copy.overview.search} />{query && <button className="feature-button" type="button" onClick={() => setQuery('')}>{copy.overview.reset}</button>}</div>
      <Table columns={copy.overview.columns} empty={copy.overview.empty} rows={visible.map((item) => ({ id: item.id, cells: [
        <Link key="name" className="supplier-link" to={to(`suppliers/${item.id}`)}><strong>{item.name}</strong><small>{item.code}</small></Link>,
        <span key="contact">{item.contactName ? `${item.contactName} · ${item.phone ?? ''}` : item.phone ?? item.email ?? copy.overview.noContact}</span>,
        <span key="products">{item.productSummary ?? '—'}</span>,
        <span key="last">{item.lastReceipt ?? '—'}</span>,
        <Badge key="status" tone={item.status === 'Aktif' ? 'success' : 'neutral'}>{item.status}</Badge>,
        <Link key="open" to={to(`suppliers/${item.id}`)}>{copy.overview.viewProfile}</Link>,
      ] }))} />
    </Panel>
  </div>
}
