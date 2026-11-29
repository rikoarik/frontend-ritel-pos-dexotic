import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { StaffMobileHub, type StaffMobileLink } from './StaffMobileHub'

const cashierLinks: StaffMobileLink[] = [
  { label: 'Terminal POS', to: '/workspace/harapan/pos' },
  { label: 'Pickup', to: '/workspace/harapan/pos/pickup' },
  { label: 'Riwayat Penjualan', to: '/workspace/harapan/pos/sales' },
  { label: 'Pesanan', to: '/workspace/harapan/orders' },
]

describe('StaffMobileHub', () => {
  it('renders only the existing role-filtered destinations passed by the caller', () => {
    render(<MemoryRouter><StaffMobileHub storeName="Toko Harapan Pusat" roleLabel="Kasir" links={cashierLinks} isCashier /></MemoryRouter>)
    const nav = screen.getByRole('region', { name: 'Tugas dan navigasi' })
    expect(within(nav).getAllByRole('link')).toHaveLength(cashierLinks.length)
    expect(within(nav).queryByText('Laporan')).not.toBeInTheDocument()
    expect(screen.getByRole('note')).toHaveTextContent(/laporan organisasi, HPP beli, dan pengaturan tidak tersedia/i)
  })

  it('shows empty state when no granted links are available', () => {
    render(<MemoryRouter><StaffMobileHub storeName="Toko Harapan Pusat" roleLabel="Staf" links={[]} /></MemoryRouter>)
    expect(screen.getByText(/Belum ada tujuan navigasi/)).toBeInTheDocument()
  })
})
