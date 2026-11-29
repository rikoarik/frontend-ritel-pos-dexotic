import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { DesignProvider } from '../../design'
import { CustomerAccountScreens } from './CustomerAccountScreens'
import type { CustomerOrderView } from './types'

const profile = { name: 'Ibu Sri Wahyuni', email: 'sri.wahyuni@wargamandiri.id', phone: '0812-4490-6120', memberId: 'KSU-ANG-0019', membershipStatus: 'Anggota Aktif' }
const order: CustomerOrderView = {
  id: 'ORD-2026-0194', status: 'Selesai', paymentStatus: 'Lunas', total: 142000, createdAt: '28 Nov 2026, 10:10 WIB', receiptId: 'TRX-079-018', cashTendered: 150000, change: 8000,
  items: [{ name: 'Beras Pandan Wangi 5 kg', quantity: 1, unit: 'sak', unitPrice: 72000, subtotal: 72000 }, { name: 'Kecap Manis 550 ml', quantity: 2, unit: 'botol', unitPrice: 22000, subtotal: 44000 }, { name: 'Tepung Terigu 1 kg', quantity: 2, unit: 'bungkus', unitPrice: 13000, subtotal: 26000 }],
}
function mount(section: 'account' | 'account/membership' | 'orders' | `orders/${string}` | `orders/${string}/receipt`, extras: Record<string, unknown> = {}) {
  return render(<DesignProvider><MemoryRouter><CustomerAccountScreens section={section} profile={profile} orders={[order]} {...extras} /></MemoryRouter></DesignProvider>)
}

describe('CustomerAccountScreens', () => {
  it('shows only customer account summary with exact membership identity', () => {
    mount('account', { membership: { status: 'Anggota Aktif', memberId: 'KSU-ANG-0019' } })
    expect(screen.getByText('Ibu Sri Wahyuni')).toBeInTheDocument()
    expect(screen.getByText('KSU-ANG-0019')).toBeInTheDocument()
    expect(screen.queryByText(/catatan internal/i)).not.toBeInTheDocument()
  })
  it('keeps member tariff and review decisions locked', () => {
    mount('account/membership', { membership: { status: 'Anggota Aktif', memberId: 'KSU-ANG-0019' } })
    expect(screen.getByText('Harga Reguler Default')).toBeInTheDocument()
    expect(screen.getAllByText('Belum Diaktifkan')).toHaveLength(2)
    expect(screen.getAllByText(/ditetapkan oleh pengurus/i)).toHaveLength(2)
  })
  it('renders exact historic receipt values without a fake print action', () => {
    mount('orders/ORD-2026-0194/receipt')
    expect(screen.getByText('Rp 142.000')).toBeInTheDocument()
    expect(screen.getByText('Rp 150.000')).toBeInTheDocument()
    expect(screen.getByText('Rp 8.000')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /cetak/i })).not.toBeInTheDocument()
  })
  it('locks cancellation unless policy permits and a real handler exists', () => {
    const first = mount('orders/ORD-2026-0194')
    expect(screen.queryByRole('button', { name: 'Batalkan Pesanan' })).not.toBeInTheDocument()
    first.unmount()
    const locked = mount('orders/ORD-2026-0214', { orders: [{ ...order, id: 'ORD-2026-0214', status: 'Pesanan Masuk', paymentStatus: 'Belum Lunas' }] })
    expect(screen.getByRole('button', { name: 'Batalkan Pesanan' })).toHaveAttribute('aria-disabled', 'true')
    locked.unmount()
    const cancel = vi.fn()
    mount('orders/ORD-2026-0214', { orders: [{ ...order, id: 'ORD-2026-0214', status: 'Pesanan Masuk', paymentStatus: 'Belum Lunas' }], onCancelOrder: cancel })
    expect(screen.getByRole('button', { name: 'Batalkan Pesanan' })).toBeEnabled()
  })
})
