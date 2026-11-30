import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { LandingPage } from './LandingPage'
import { retailProductsSeed } from '../../application/fixtures/catalog'

describe('marketing landing', () => {
  it('renders the Figma sections, honest maturity labels, and keeps hero plates non-interactive', () => {
    const onRequestDemo = vi.fn()
    const onOpenDemo = vi.fn()
    render(
      <MemoryRouter initialEntries={['/']}>
        <LandingPage products={retailProductsSeed} onRequestDemo={onRequestDemo} onOpenDemo={onOpenDemo} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Etalase, kasir, dan stok terhubung.' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Dari katalog ke antrean pesanan' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Kelola beberapa gerai dari satu tempat' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Belanja dan cek stok dari ponsel' })).toBeInTheDocument()
    expect(screen.getAllByText('Pilot Terarah').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Ritel & Grosir').length).toBeGreaterThan(0)
    expect(screen.getByText('AMB-4821')).toBeInTheDocument()
    const heroVisual = screen.getByRole('group', { name: 'Pratinjau produk Dexotic Commerce' })
    expect(within(heroVisual).queryByRole('button')).not.toBeInTheDocument()
  })

  it('opens the Produk mega menu', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/']}>
        <LandingPage products={retailProductsSeed} onRequestDemo={() => undefined} onOpenDemo={() => undefined} />
      </MemoryRouter>,
    )
    await user.click(screen.getByRole('button', { name: /Produk/ }))
    expect(screen.getByRole('group', { name: 'Menu Produk' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /AI Commerce/ }).length).toBeGreaterThan(0)
  })

  it('expands the first FAQ answer through its own control', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/']}>
        <LandingPage products={retailProductsSeed} onRequestDemo={() => undefined} onOpenDemo={() => undefined} />
      </MemoryRouter>,
    )
    const faqButton = screen.getByRole('button', { name: 'Apakah stok di kasir POS dan toko online langsung tersinkron?' })
    expect(faqButton).toHaveAttribute('aria-expanded', 'true')
    await user.click(faqButton)
    expect(faqButton).toHaveAttribute('aria-expanded', 'false')
  })
})
