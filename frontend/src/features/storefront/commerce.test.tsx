import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMockApi } from '../../application/mock'
import { ApiError } from '../../application/contracts'
import { customerCheckoutCopy as copy } from '../../copy/customerCheckout'
import { CheckoutScreen } from './CheckoutScreen'
import { CartMergeScreen } from './CartMergeScreen'
import { useCustomerCart } from './useCustomerCart'
import { clearGuestCart, readGuestCart } from './guestCart'

function setup() {
  const api = createMockApi()
  const session = api.customerLogin('siti.aminah@wargamandiri.id', 'Ritel-Demo-2026').session
  const store = api.customerPreview.store('harapan-pusat')!
  const products = api.customerPreview.products(store.slug)
  const account = api.customerCart(session, store.id)
  const cart = account.lines.map((line) => ({ productId: line.productId, quantity: line.quantity, name: line.name, unit: line.unit, price: line.unitPrice, maxQuantity: line.maxQuantity }))
  return { api, session, store, products, cart }
}

describe('customer commerce interactions', () => {
  afterEach(() => vi.restoreAllMocks())
  it('keeps rapid authenticated additions rather than losing batched updates', () => {
    const { api, session, store, products } = setup()
    const expired = vi.fn()
    const { result } = renderHook(() => useCustomerCart({ api, session, storeId: store.id, products, onSessionExpired: expired }))
    const line = result.current.lines[0]
    act(() => {
      result.current.add(line.productId)
      result.current.add(line.productId)
      result.current.add(line.productId)
    })
    expect(result.current.lines[0].quantity).toBe(line.quantity + 3)
    expect(api.customerCart(session, store.id).lines[0].quantity).toBe(line.quantity + 3)
  })

  it('persists rapid guest additions and rejects invalid quantities without deleting drafts', () => {
    const { api, store, products } = setup()
    clearGuestCart(store.id)
    const expired = vi.fn()
    const { result } = renderHook(() => useCustomerCart({ api, session: null, storeId: store.id, products, onSessionExpired: expired }))
    const product = products.find((item) => item.availability === 'available')!
    act(() => {
      result.current.add(product.id)
      result.current.add(product.id)
      result.current.add(product.id)
      result.current.setQuantity(product.id, -1)
    })
    expect(result.current.lines[0].quantity).toBe(3)
    expect(readGuestCart(store.id)).toEqual([{ productId: product.id, quantity: 3 }])
    clearGuestCart(store.id)
  })

  it('requires status check after uncertainty and recovers the committed order without a retry', () => {
    const { api, session, store, cart } = setup()
    const realCreate = api.customerCreateOrder
    const spy = vi.spyOn(api, 'customerCreateOrder').mockImplementation((current, request) => realCreate(current, { ...request, simulateNetworkDrop: true }))
    const created = vi.fn()
    render(<CheckoutScreen api={api} session={session} store={store} cart={cart} onBack={vi.fn()} onReload={vi.fn()} onCreated={created} onSessionExpired={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: copy.quoteAction }))
    fireEvent.click(screen.getByRole('button', { name: copy.confirmOrder }))
    expect(screen.getByRole('button', { name: copy.retrySame })).toHaveAttribute('aria-disabled', 'true')
    expect(created).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: copy.checkStatus }))
    expect(created).toHaveBeenCalledOnce()
    expect(spy).toHaveBeenCalledOnce()
  })

  it('forces an explicit choice for duplicate merge lines before continuing', () => {
    const { api, session, store, products } = setup()
    const accountCart = api.customerCart(session, store.id)
    const line = accountCart.lines[0]
    const merge = vi.fn(() => accountCart)
    const proceed = vi.fn()
    render(<CartMergeScreen store={store} products={products} guestLines={[{ productId: line.productId, quantity: 2 }]} accountCart={accountCart} notice="" onMerge={merge} onBack={vi.fn()} onContinue={proceed} />)
    expect(screen.getByRole('button', { name: copy.mergeConfirm })).toHaveAttribute('aria-disabled', 'true')
    fireEvent.change(screen.getByRole('combobox', { name: `${copy.mergeStrategy}: ${line.name}` }), { target: { value: 'account' } })
    fireEvent.click(screen.getByRole('button', { name: copy.mergeConfirm }))
    expect(merge).toHaveBeenCalledWith({ [line.productId]: 'account' })
    expect(proceed).toHaveBeenCalledOnce()
  })

  it('requires a fresh quote and a second explicit confirmation after local expiry', () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(1000)
    const { api, session, store, cart } = setup()
    const realQuote = api.customerQuote
    vi.spyOn(api, 'customerQuote').mockImplementation((current, request) => {
      const quote = realQuote(current, request)
      return { ...quote, expiresAt: quote.createdAt + 1 }
    })
    const create = vi.spyOn(api, 'customerCreateOrder')
    const created = vi.fn()
    render(<CheckoutScreen api={api} session={session} store={store} cart={cart} onBack={vi.fn()} onReload={vi.fn()} onCreated={created} onSessionExpired={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: copy.quoteAction }))
    clock.mockReturnValue(1001)
    fireEvent.click(screen.getByRole('button', { name: copy.confirmOrder }))
    expect(create).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent(copy.quoteExpired)
    fireEvent.click(screen.getByRole('button', { name: copy.quoteAction }))
    expect(create).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: copy.confirmOrder }))
    expect(created).toHaveBeenCalledOnce()
  })

  it('restores an uncommitted uncertain attempt after remount and checks before retrying the original request', () => {
    const { api, session, store, cart } = setup()
    const realCreate = api.customerCreateOrder
    const create = vi.spyOn(api, 'customerCreateOrder')
      .mockImplementationOnce(() => { throw new ApiError('NETWORK_UNCERTAIN', copy.uncertainBody) })
      .mockImplementation(realCreate)
    const quote = vi.spyOn(api, 'customerQuote')
    const check = vi.spyOn(api, 'customerOrderStatus')
    const created = vi.fn()
    const callbacks = { onBack: vi.fn(), onReload: vi.fn(), onCreated: created, onSessionExpired: vi.fn() }
    const first = render(<CheckoutScreen api={api} session={session} store={store} cart={cart} {...callbacks} />)
    fireEvent.click(screen.getByRole('button', { name: copy.quoteAction }))
    fireEvent.click(screen.getByRole('button', { name: copy.confirmOrder }))
    const original = create.mock.calls[0][1]
    first.unmount()
    const restored = render(<CheckoutScreen api={api} session={session} store={store} cart={cart.map((line) => ({ ...line, quantity: line.quantity + 1 }))} {...callbacks} />)
    expect(screen.queryByRole('button', { name: copy.quoteAction })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: copy.retrySame })).toHaveAttribute('aria-disabled', 'true')
    expect(quote).toHaveBeenCalledOnce()
    expect(create).toHaveBeenCalledOnce()
    fireEvent.click(screen.getByRole('button', { name: copy.checkStatus }))
    expect(check).toHaveBeenCalledWith(session, original.idempotencyKey, store.id)
    fireEvent.click(screen.getByRole('button', { name: copy.retrySame }))
    expect(create.mock.calls[1][1]).toEqual(original)
    expect(created).toHaveBeenCalledOnce()
    expect(quote).toHaveBeenCalledOnce()
    restored.unmount()
    render(<CheckoutScreen api={api} session={session} store={store} cart={[]} {...callbacks} />)
    expect(screen.queryByRole('button', { name: copy.checkStatus })).not.toBeInTheDocument()
  })

  it('isolates recovery by adapter, owner and store, then recovers the original committed request', () => {
    const { api, session, store, cart } = setup()
    const realCreate = api.customerCreateOrder
    const create = vi.spyOn(api, 'customerCreateOrder').mockImplementation((current, request) => realCreate(current, { ...request, simulateNetworkDrop: true }))
    const created = vi.fn()
    const callbacks = { onBack: vi.fn(), onReload: vi.fn(), onCreated: created, onSessionExpired: vi.fn() }
    const view = render(<CheckoutScreen api={api} session={session} store={store} cart={cart} {...callbacks} />)
    fireEvent.click(screen.getByRole('button', { name: copy.quoteAction }))
    fireEvent.click(screen.getByRole('button', { name: copy.confirmOrder }))
    const other = api.customerLogin('rina.kusuma@wargamandiri.id', 'Ritel-Demo-2026').session
    view.rerender(<CheckoutScreen api={api} session={other} store={store} cart={[]} {...callbacks} />)
    expect(screen.queryByRole('button', { name: copy.checkStatus })).not.toBeInTheDocument()
    const closedStore = api.customerPreview.store('sembako-barat')!
    view.rerender(<CheckoutScreen api={api} session={session} store={closedStore} cart={[]} {...callbacks} />)
    expect(screen.queryByRole('button', { name: copy.checkStatus })).not.toBeInTheDocument()
    const independent = setup()
    view.rerender(<CheckoutScreen api={independent.api} session={independent.session} store={independent.store} cart={independent.cart} {...callbacks} />)
    expect(screen.queryByRole('button', { name: copy.checkStatus })).not.toBeInTheDocument()
    view.unmount()
    render(<CheckoutScreen api={api} session={session} store={store} cart={[]} {...callbacks} />)
    expect(screen.getByRole('button', { name: copy.retrySame })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.queryByText(copy.cartEmpty)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: copy.checkStatus }))
    expect(created).toHaveBeenCalledOnce()
    expect(create).toHaveBeenCalledOnce()
  })

  it('uses numeric availability rather than parsing compatibility labels when provided', () => {
    const { api, store, products } = setup()
    clearGuestCart(store.id)
    const product = { ...products[0], availability: 'available' as const, availableQuantity: 2, availabilityLabel: 'Barang tersedia' }
    const stableProducts = [product]
    const expired = vi.fn()
    const { result } = renderHook(() => useCustomerCart({ api, session: null, storeId: store.id, products: stableProducts, onSessionExpired: expired }))
    act(() => { result.current.add(product.id, 2) })
    expect(result.current.lines[0].quantity).toBe(2)
    act(() => { result.current.add(product.id) })
    expect(result.current.lines[0].quantity).toBe(2)
    expect(result.current.notice).not.toBe('')
    clearGuestCart(store.id)
  })
})
