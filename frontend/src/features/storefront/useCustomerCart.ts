import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError } from '../../application/contracts'
import type {
  CartMergeResolution,
  CustomerApi,
  CustomerCartLineInput,
  CustomerCartView,
  CustomerSession,
} from '../../application/contracts'
import { customerStoreCopy } from '../../copy/customerStore'
import { customerCheckoutCopy } from '../../copy/customerCheckout'
import type { PublicCartLineView, PublicProductView } from './types'
import { clearGuestCart, readGuestCart, writeGuestCart } from './guestCart'

function limitOf(product: PublicProductView) {
  if (product.availability === 'out') return 0
  if (typeof product.availableQuantity === 'number' && Number.isSafeInteger(product.availableQuantity) && product.availableQuantity >= 0) return product.availableQuantity
  const match = product.availabilityLabel.match(/\d+/)
  return Number(match?.[0] ?? 0)
}

function resolveGuestLines(products: readonly PublicProductView[], lines: readonly CustomerCartLineInput[]): PublicCartLineView[] {
  return lines.map((line): PublicCartLineView => {
    const product = products.find((candidate) => candidate.id === line.productId)
    if (!product) return {
      productId: line.productId, name: customerCheckoutCopy.unavailableProductName, unit: '', price: 0,
      quantity: line.quantity, maxQuantity: 0,
    }
    return {
      productId: product.id,
      name: product.name,
      unit: product.unit,
      price: product.price,
      quantity: line.quantity,
      imageUrl: product.imageUrl,
      maxQuantity: limitOf(product),
    }
  })
}

function viewToLines(view: CustomerCartView): PublicCartLineView[] {
  return view.lines.map((line) => ({
    productId: line.productId,
    name: line.name,
    unit: line.unit,
    price: line.unitPrice,
    quantity: line.quantity,
    maxQuantity: line.maxQuantity,
  }))
}

function inputsOf(lines: readonly PublicCartLineView[]): CustomerCartLineInput[] {
  return lines.map((line) => ({ productId: line.productId, quantity: line.quantity }))
}

export function useCustomerCart({
  api,
  session,
  storeId,
  products,
  onSessionExpired,
}: Readonly<{
  api: CustomerApi
  session: CustomerSession | null
  storeId: string
  products: readonly PublicProductView[]
  onSessionExpired: () => void
}>) {
  const [lines, setLines] = useState<PublicCartLineView[]>([])
  const linesRef = useRef<PublicCartLineView[]>([])
  const updateLines = useCallback((next: PublicCartLineView[]) => {
    linesRef.current = next
    setLines(next)
  }, [])
  const [accountCart, setAccountCart] = useState<CustomerCartView | null>(null)
  const [guestLines, setGuestLines] = useState<CustomerCartLineInput[]>([])
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    setNotice('')
    const pending = readGuestCart(storeId)
    setGuestLines(pending)
    if (!session) {
      setAccountCart(null)
      updateLines(resolveGuestLines(products, pending))
      if (pending.some((line) => !products.some((product) => product.id === line.productId))) {
        setNotice(customerCheckoutCopy.unavailableDraft)
      }
      setLoading(false)
      return
    }
    try {
      const view = api.customerCart(session, storeId)
      setAccountCart(view)
      updateLines(viewToLines(view))
    } catch (cause) {
      if (cause instanceof ApiError && cause.code === 'UNAUTHENTICATED') {
        onSessionExpired()
        return
      }
      setNotice(cause instanceof Error ? cause.message : customerStoreCopy.cartLoadFailed)
    } finally {
      setLoading(false)
    }
  }, [api, session, storeId, products, reloadToken, onSessionExpired, updateLines])

  const commitGuest = useCallback((next: PublicCartLineView[]) => {
    updateLines(next)
    try {
      writeGuestCart(storeId, inputsOf(next))
      setNotice('')
    } catch {
      setNotice(customerCheckoutCopy.storageFailed)
    }
    setGuestLines(inputsOf(next))
  }, [storeId, updateLines])

  const commitAccount = useCallback((next: PublicCartLineView[]) => {
    if (!session) return false
    try {
      const view = api.customerSetCart(session, storeId, inputsOf(next))
      setAccountCart(view)
      updateLines(viewToLines(view))
      setNotice('')
      return true
    } catch (cause) {
      if (cause instanceof ApiError && cause.code === 'UNAUTHENTICATED') onSessionExpired()
      setNotice(cause instanceof Error ? cause.message : customerStoreCopy.cartSaveFailed)
      return false
    }
  }, [api, onSessionExpired, session, storeId, updateLines])

  const setQuantity = useCallback((productId: string, quantity: number) => {
    if (!Number.isSafeInteger(quantity) || quantity < 0) {
      setNotice(customerCheckoutCopy.invalidQuantity)
      return false
    }
    const current = linesRef.current.find((line) => line.productId === productId)
    if (!current) return false
    if (quantity <= 0) {
      const next = linesRef.current.filter((line) => line.productId !== productId)
      return session ? commitAccount(next) : (commitGuest(next), true)
    }
    const max = current.maxQuantity ?? 0
    if (quantity > max) {
      setNotice(customerStoreCopy.cartLimitReached(current.name, max, current.unit))
      return false
    }
    const next = linesRef.current.map((line) => line.productId === productId ? { ...line, quantity } : line)
    return session ? commitAccount(next) : (commitGuest(next), true)
  }, [commitAccount, commitGuest, session])

  const add = useCallback((productId: string, quantity = 1) => {
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      setNotice(customerCheckoutCopy.invalidQuantity)
      return false
    }
    const existing = linesRef.current.find((line) => line.productId === productId)
    if (existing) return setQuantity(productId, existing.quantity + quantity)
    const product = products.find((candidate) => candidate.id === productId)
    if (!product) return false
    const max = limitOf(product)
    if (quantity > max) {
      setNotice(customerStoreCopy.cartLimitReached(product.name, max, product.unit))
      return false
    }
    const next = [...linesRef.current, {
      productId: product.id, name: product.name, unit: product.unit, price: product.price,
      quantity, imageUrl: product.imageUrl, maxQuantity: max,
    }]
    return session ? commitAccount(next) : (commitGuest(next), true)
  }, [commitAccount, commitGuest, products, session, setQuantity])

  const clear = useCallback(() => {
    if (session) {
      try {
        const view = api.customerClearCart(session, storeId)
        setAccountCart(view)
        updateLines([])
      } catch (cause) {
        if (cause instanceof ApiError && cause.code === 'UNAUTHENTICATED') onSessionExpired()
        setNotice(cause instanceof Error ? cause.message : customerStoreCopy.cartSaveFailed)
      }
      return
    }
    clearGuestCart(storeId)
    setGuestLines([])
    updateLines([])
  }, [api, onSessionExpired, session, storeId, updateLines])

  const mergeGuest = useCallback((resolutions: Readonly<Record<string, CartMergeResolution>>) => {
    if (!session) return null
    try {
      const view = api.customerMergeCart(session, { storeId, guestLines: readGuestCart(storeId), resolutions })
      clearGuestCart(storeId)
      setGuestLines([])
      setAccountCart(view)
      updateLines(viewToLines(view))
      setNotice('')
      return view
    } catch (cause) {
      if (cause instanceof ApiError && cause.code === 'UNAUTHENTICATED') onSessionExpired()
      setNotice(cause instanceof Error ? cause.message : customerStoreCopy.cartMergeFailed)
      return null
    }
  }, [api, onSessionExpired, session, storeId, updateLines])

  const reload = useCallback(() => setReloadToken((value) => value + 1), [])
  const count = useMemo(() => lines.reduce((sum, line) => sum + line.quantity, 0), [lines])

  return {
    lines,
    count,
    loading,
    notice,
    accountCart,
    guestLines,
    setNotice,
    setQuantity,
    add,
    clear,
    mergeGuest,
    reload,
  }
}
