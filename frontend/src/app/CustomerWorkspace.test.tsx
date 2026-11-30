import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '../App'
import { createMockApi } from '../application/mock'
import { DesignProvider } from '../design'

function renderCustomer(path = '/') {
  const api = createMockApi()
  render(<DesignProvider><MemoryRouter initialEntries={[path]}><AppRoutes api={api} /></MemoryRouter></DesignProvider>)
  return api
}

describe('FE-09 public customer preview', () => {
  beforeEach(() => { localStorage.clear(); sessionStorage.clear() })
  it('projects only public product data from the shared mock state', () => {
    const api = createMockApi()
    const products = api.customerPreview.products('harapan-pusat')
    expect(products).toHaveLength(8)
    expect(products.find((product) => product.id === 'brs-pnd-5kg')).toMatchObject({ name: 'Beras Pandan Wangi 5 kg', price: 72000, availabilityLabel: 'Tersedia 97 sak' })
    expect(products.find((product) => product.id === 'gul-pas-1kg')).toMatchObject({ price: 17000, availability: 'out' })
    expect(JSON.stringify(products)).not.toMatch(/privateHpp|physical|reserved|sku|barcode/i)
    expect(api.customerPreview.products('sembako-barat')).toEqual([])
  })

  it('shares guest catalog/chat draft and requests customer authentication before quote', async () => {
    const user = userEvent.setup()
    renderCustomer('/s/harapan-pusat/catalog')
    const cartTitle = await screen.findByText('Keranjang Bersama')
    expect(cartTitle.closest('aside')).toHaveTextContent('0 produk · 0 unit')
    const rice = screen.getByRole('button', { name: 'Beras Pandan Wangi 5 kg' }).closest('article')!
    await user.click(rice.querySelector('.rp-button')!)
    expect(cartTitle.closest('aside')).toHaveTextContent('Rp 72.000')

    await user.click(screen.getAllByRole('button', { name: 'Chat Belanja' })[0])
    expect(await screen.findByRole('complementary', { name: 'Keranjang Bersama' })).toHaveTextContent('Rp 72.000')
    await user.click(screen.getByRole('button', { name: 'Lanjut ke Checkout' }))
    expect(await screen.findByRole('heading', { name: 'Masuk ke akun pelanggan' })).toBeInTheDocument()
    const persisted = JSON.stringify(localStorage)
    expect(persisted).toContain('brs-pnd-5kg')
    expect(persisted).not.toMatch(/72000|password|email|accessToken/)
  })

  it('does not reveal customer orders without customer authentication', async () => {
    renderCustomer('/s/harapan-pusat/orders')
    expect(await screen.findByRole('heading', { name: 'Masuk ke akun pelanggan' })).toBeInTheDocument()
    expect(screen.queryByText('ORD-2026-0214')).not.toBeInTheDocument()
  })
})
