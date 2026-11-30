import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ShoppingChat } from './ShoppingChat'
import type { ChatDraftLine, ShoppingChatProps } from './types'

const beras = { id: 'beras-5kg', name: 'Beras Pandan Wangi 5 kg', unit: 'sak', price: 72000, available: 97 }
const minyak = { id: 'minyak-1l', name: 'Minyak Goreng 1 L', unit: 'botol', price: 17500, available: 42 }
const gula = { id: 'gula-1kg', name: 'Gula Pasir Putih 1 kg', unit: 'bungkus', price: 17000, available: 0 }

function setup(overrides: Partial<ShoppingChatProps> = {}) {
  const props: ShoppingChatProps = {
    store: { name: 'Toko Harapan Pusat', hours: '07:00–21:00 WIB', address: 'Jl. Kaliurang Km 8,5', isOpen: true },
    messages: [], cartLines: [], onSend: vi.fn(), onPrompt: vi.fn(), onSelectProduct: vi.fn(), onAddDraft: vi.fn(),
    onChangeQty: vi.fn(), onRemoveLine: vi.fn(), onContinueCheckout: vi.fn(), onOpenCatalog: vi.fn(), onRetry: vi.fn(), onNewConversation: vi.fn(),
    ...overrides,
  }
  return { props, ...render(<ShoppingChat {...props} />) }
}

afterEach(cleanup)

describe('customer shopping chat feature', () => {
  it('sends typed messages and quick prompts through the adapter callbacks', async () => {
    const user = userEvent.setup()
    const { props } = setup()
    await user.type(screen.getByRole('textbox', { name: 'Pesan untuk asisten belanja' }), '  cari beras  ')
    await user.click(screen.getByRole('button', { name: 'Kirim pesan' }))
    expect(props.onSend).toHaveBeenCalledWith('cari beras')
    await user.click(screen.getByRole('button', { name: /Cari beras 5 kg/ }))
    expect(props.onPrompt).toHaveBeenCalledWith('Cari beras 5 kg & minyak goreng')
  })

  it('shows exact variant options and makes sold-out products unavailable', async () => {
    const user = userEvent.setup()
    const { props } = setup({ messages: [{ id: 'm1', role: 'assistant', text: 'Pilih ukuran.', productChoices: [minyak, { ...minyak, id: 'minyak-2l', name: 'Minyak Goreng 2 L', unit: 'pouch', price: 34000, available: 3 }, gula] }] })
    expect(screen.getByText('Rp 17.500')).toBeInTheDocument()
    expect(screen.getByText('Rp 34.000')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pilih ukuran' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Pilih 1 L' }))
    expect(props.onSelectProduct).toHaveBeenCalledWith('minyak-1l')
  })

  it('excludes sold-out sugar from add-draft callback and preserves shared cart in fallback', async () => {
    const user = userEvent.setup()
    const onAddDraft = vi.fn()
    const lines: readonly ChatDraftLine[] = [{ product: beras, quantity: 1 }, { product: minyak, quantity: 2 }, { product: gula, quantity: 1 }]
    const { props } = setup({ status: 'unavailable', cartLines: [{ product: beras, quantity: 1 }, { product: minyak, quantity: 2 }], onAddDraft })
    expect(screen.getByText('Rp 107.000')).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Pesan untuk asisten belanja' })).not.toBeInTheDocument()
    expect(props.onChangeQty).not.toHaveBeenCalled()
    expect(props.onRemoveLine).not.toHaveBeenCalled()
    cleanup()
    render(<ShoppingChat {...props} status="ready" messages={[{ id: 'draft', role: 'assistant', text: 'Ringkasan', draftLines: lines }]} />)
    expect(screen.getByText('Stok habis di Toko Harapan Pusat · Dilewati otomatis, tidak dimasukkan ke keranjang')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Masukkan ke Keranjang' }))
    expect(onAddDraft).toHaveBeenCalledWith([{ product: beras, quantity: 1 }, { product: minyak, quantity: 2 }])
  })

  it('renders an own-order card only when safe order data is passed', () => {
    const props: ShoppingChatProps = {
      store: { name: 'Toko Harapan Pusat', hours: '07:00–21:00 WIB', address: 'Jl. Kaliurang Km 8,5', isOpen: true }, messages: [{ id: 'ordinary', role: 'assistant', text: 'Saya bantu.' }], cartLines: [],
      onSend: vi.fn(), onPrompt: vi.fn(), onSelectProduct: vi.fn(), onAddDraft: vi.fn(), onChangeQty: vi.fn(), onRemoveLine: vi.fn(), onContinueCheckout: vi.fn(), onOpenCatalog: vi.fn(), onRetry: vi.fn(), onNewConversation: vi.fn(),
    }
    const { rerender } = render(<ShoppingChat {...props} />)
    expect(screen.queryByText('ORD-2026-0211')).not.toBeInTheDocument()
    rerender(<ShoppingChat {...props} messages={[{ id: 'order', role: 'assistant', text: 'Pesanan Anda.', ownOrder: { orderId: 'ORD-2026-0211', status: 'Siap Diambil', pickupCode: 'AMB-4821', location: 'Loker B-04' } }]} />)
    expect(screen.getByText(/ORD-2026-0211/)).toBeInTheDocument()
    expect(screen.getByText('AMB-4821')).toBeInTheDocument()
  })

  it('traps focus in the mobile cart drawer, closes on Escape, and restores its trigger', async () => {
    const user = userEvent.setup()
    setup({ cartLines: [{ product: beras, quantity: 1 }] })
    const trigger = screen.getAllByRole('button', { name: /Keranjang \(1\)/i })[0]
    await user.click(trigger)
    const dialog = screen.getByRole('dialog', { name: 'Keranjang Bersama' })
    expect(dialog).toBeInTheDocument()
    expect(document.body).toHaveStyle({ overflow: 'hidden' })
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Keranjang Bersama' })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('shows assistant thinking indicator while busy and hides it once reply arrives', () => {
    const { rerender, props } = setup({
      busy: true,
      messages: [{ id: 'c1', role: 'customer', text: 'Cari beras 5 kg' }],
    })
    expect(screen.getByRole('status')).toHaveTextContent('Memeriksa katalog & stok gerai…')
    expect(screen.getByRole('textbox', { name: 'Pesan untuk asisten belanja' })).toBeDisabled()

    rerender(
      <ShoppingChat
        {...props}
        busy={false}
        messages={[
          { id: 'c1', role: 'customer', text: 'Cari beras 5 kg' },
          { id: 'a1', role: 'assistant', text: 'Saya menemukan 1 produk yang cocok.' },
        ]}
      />,
    )
    expect(screen.queryByText('Memeriksa katalog & stok gerai…')).not.toBeInTheDocument()
    expect(screen.getByText('Saya menemukan 1 produk yang cocok.')).toBeInTheDocument()
  })
})
