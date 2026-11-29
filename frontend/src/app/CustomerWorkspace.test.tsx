import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../App'
import { createMockApi } from '../application/mock'
import { DesignProvider } from '../design'

function renderCustomer(path = '/') {
  const api = createMockApi()
  render(<DesignProvider><MemoryRouter initialEntries={[path]}><AppRoutes api={api} /></MemoryRouter></DesignProvider>)
  return api
}

describe('FE-09 public customer preview', () => {
  it('projects only public product data from the shared mock state', () => {
    const api = createMockApi()
    const products = api.customerPreview.products('harapan-pusat')
    expect(products).toHaveLength(8)
    expect(products.find((product) => product.id === 'brs-pnd-5kg')).toMatchObject({ name: 'Beras Pandan Wangi 5 kg', price: 72000, availabilityLabel: 'Tersedia 97 sak' })
    expect(products.find((product) => product.id === 'gul-pas-1kg')).toMatchObject({ price: 17000, availability: 'out' })
    expect(JSON.stringify(products)).not.toMatch(/privateHpp|physical|reserved|sku|barcode/i)
    expect(api.customerPreview.products('sembako-barat')).toEqual([])
  })

  it('shares catalog and chat cart state and disables checkout mutation in preview', async () => {
    const user = userEvent.setup()
    renderCustomer('/s/harapan-pusat/catalog')
    const cartTitle = await screen.findByText('Keranjang Bersama')
    expect(cartTitle.closest('aside')).toHaveTextContent('2 produk · 3 unit')
    expect(cartTitle.closest('aside')).toHaveTextContent('Rp 107.000')

    await user.click(screen.getAllByRole('button', { name: 'Chat Belanja' })[0])
    expect(await screen.findByText('Rp 107.000')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Lanjut ke Checkout' }))
    expect(await screen.findByText(/Stok belum dipesan dan belum ada pesanan yang dibuat/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Konfirmasi dinonaktifkan' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('does not reveal customer orders or authenticate through the mock preview', async () => {
    const user = userEvent.setup()
    renderCustomer('/s/harapan-pusat/orders')
    expect(await screen.findAllByText(/Masuk diperlukan untuk melihat pesanan/i)).not.toHaveLength(0)
    await user.click(screen.getByRole('button', { name: 'Masuk' }))
    expect(screen.getByRole('heading', { name: 'Masuk ke akun pelanggan' })).toBeInTheDocument()
    expect(screen.getByText(/Tidak ada email yang dikirim/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Belum tersedia di pratinjau' })).toHaveAttribute('aria-disabled', 'true')
  })
})
