import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { retailProductsSeed } from '../../application/fixtures/catalog'
import type { StockLookupItem } from './StaffMobileStockLookup'
import { projectStockLookupItems, StaffMobileStockLookup } from './StaffMobileStockLookup'

const products: StockLookupItem[] = [
  { id: 'brs-pnd-5kg', sku: 'BRS-PND-5KG', barcode: '8991002100451', name: 'Beras Pandan Wangi 5 kg', unit: 'sak', physical: 100, reserved: 3, sellable: 97, damaged: 2 },
]

describe('StaffMobileStockLookup', () => {
  it('searches the authorized DTO and shows all four exact buckets without cost fields', () => {
    render(<MemoryRouter><StaffMobileStockLookup role="operations" products={products} quickLinks={[{ label: 'Input Opname', to: '/workspace/harapan/inventory/stocktakes/new' }]} /></MemoryRouter>)
    fireEvent.change(screen.getByRole('searchbox', { name: 'Cari nama produk, SKU, atau barcode' }), { target: { value: '8991002100451' } })
    const list = screen.getByRole('list', { name: 'Saldo stok 4 bucket' })
    expect(within(list).getByText('Beras Pandan Wangi 5 kg')).toBeInTheDocument()
    expect(within(list).getByText('Fisik Layak')).toBeInTheDocument()
    expect(within(list).getByText('100 sak')).toBeInTheDocument()
    expect(within(list).getByText('Direservasi')).toBeInTheDocument()
    expect(within(list).getByText('3 sak')).toBeInTheDocument()
    expect(within(list).getByText('Tersedia Jual')).toBeInTheDocument()
    expect(within(list).getByText('97 sak')).toBeInTheDocument()
    expect(within(list).getByText('Rusak / Non-Layak')).toBeInTheDocument()
    expect(within(list).getByText('2 sak')).toBeInTheDocument()
    expect(screen.queryByText(/HPP|Rp/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Input Opname' })).toHaveAttribute('href', '/workspace/harapan/inventory/stocktakes/new')
  })

  it('shows unavailable when caller has no authorized read and does not show stock values', () => {
    render(<MemoryRouter><StaffMobileStockLookup role="cashier" products={products} /></MemoryRouter>)
    expect(screen.getByRole('status')).toHaveTextContent('Data saldo stok tidak tersedia untuk peran atau gerai ini.')
    expect(screen.queryByText(/Fisik Layak|Direservasi|Tersedia Jual|Rusak/)).not.toBeInTheDocument()
  })

  it('distinguishes an authorized empty result from a denied response', () => {
    render(<MemoryRouter><StaffMobileStockLookup role="admin" products={[]} /></MemoryRouter>)
    expect(screen.getByRole('status')).toHaveTextContent('Produk tidak ditemukan.')
    expect(screen.queryByText(/Data saldo stok tidak tersedia/)).not.toBeInTheDocument()
  })

  it('projects only the four stock buckets for admin/operations and denies other roles', () => {
    const projected = projectStockLookupItems('operations', retailProductsSeed)
    expect(projected?.[0]).toEqual({ id: 'brs-pnd-5kg', sku: 'BRS-PND-5KG', barcode: '8991002100451', name: 'Beras Pandan Wangi 5 kg', unit: 'sak', physical: 100, reserved: 3, sellable: 97, damaged: 2 })
    expect(projected?.[0]).not.toHaveProperty('privateHpp')
    expect(projectStockLookupItems('admin', retailProductsSeed)?.[0]).not.toHaveProperty('privateHpp')
    expect(projectStockLookupItems('cashier', retailProductsSeed)).toBeNull()
    expect(projectStockLookupItems('crm', retailProductsSeed)).toBeNull()
  })
})
