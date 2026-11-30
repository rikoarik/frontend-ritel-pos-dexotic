import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  type CandidateApi,
  type PosCustomerLookup,
  type PosData,
  type PosHoldDraft,
  type PosProduct,
  type Session,
  type StoreScope,
} from '../../application/contracts'
import { posCopy } from '../../copy/pos'
import { workspace } from '../ui'
import { type CartLine, makeIdempotencyKey } from './presentation'

export type PosTerminalProps = Readonly<{ data: PosData; session: Session; scope: StoreScope; api: CandidateApi; onRefresh: () => void }>

export function usePosTerminal({ data, session, scope, api, onRefresh }: PosTerminalProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const initialDraftsOpen = Boolean((location.state as { openDrafts?: boolean } | null)?.openDrafts)

  const searchRef = useRef<HTMLInputElement>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedCategory, setSelectedCategory] = useState<string>(posCopy.terminal.allCategories)
  const [cart, setCart] = useState<readonly CartLine[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<PosCustomerLookup | null>(null)
  const [drawer, setDrawer] = useState<'none' | 'customer' | 'drafts' | 'mobile-cart'>(
    initialDraftsOpen ? 'drafts' : 'none',
  )
  const [paymentKey, setPaymentKey] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState('')
  const [lastMatchedSku, setLastMatchedSku] = useState<string | null>(null)

  const productById = useMemo(() => new Map(data.products.map((product) => [product.id, product])), [data.products])

  const categories = useMemo(() => {
    const unique = new Set<string>()
    for (const product of data.products) unique.add(product.category)
    return [posCopy.terminal.allCategories, ...Array.from(unique)]
  }, [data.products])

  const filteredProducts = useMemo(() => {
    const term = searchQuery.trim().toLocaleLowerCase('id')
    return data.products.filter((product) => {
      const categoryOk =
        selectedCategory === posCopy.terminal.allCategories || product.category === selectedCategory
      if (!categoryOk) return false
      if (!term) return true
      return (
        product.name.toLocaleLowerCase('id').includes(term) ||
        product.sku.toLocaleLowerCase('id').includes(term) ||
        product.barcode.toLocaleLowerCase('id').includes(term)
      )
    })
  }, [data.products, searchQuery, selectedCategory])

  const cartLinesDetailed = useMemo(
    () =>
      cart
        .map((line) => {
          const product = productById.get(line.productId)
          if (!product) return null
          return {
            ...line,
            product,
            subtotal: product.price * line.qty,
            hasConflict: line.qty > product.sellable,
          }
        })
        .filter((item): item is NonNullable<typeof item> => item !== null),
    [cart, productById],
  )

  const conflicts = useMemo(() => cartLinesDetailed.filter((line) => line.hasConflict), [cartLinesDetailed])
  const hasConflicts = conflicts.length > 0
  const cartTotal = useMemo(
    () => cartLinesDetailed.reduce((sum, line) => sum + line.subtotal, 0),
    [cartLinesDetailed],
  )
  const cartUnits = useMemo(
    () => cartLinesDetailed.reduce((sum, line) => sum + line.qty, 0),
    [cartLinesDetailed],
  )
  const canCheckout = Boolean(data.activeShift) && cartLinesDetailed.length > 0 && !hasConflicts

  const addProductToCart = useCallback((product: PosProduct) => {
    if (product.sellable <= 0) {
      setStatusMessage(posCopy.terminal.scannedOutOfStock(product.name))
      return
    }
    setCart((prev) => {
      const existing = prev.find((line) => line.productId === product.id)
      if (!existing) return [...prev, { productId: product.id, qty: 1 }]
      if (existing.qty >= product.sellable) {
        setStatusMessage(posCopy.terminal.scannedMaxReached(product.name, product.sellable, product.unit))
        return prev
      }
      return prev.map((line) => (line.productId === product.id ? { ...line, qty: line.qty + 1 } : line))
    })
    setLastMatchedSku(product.sku)
    setStatusMessage(posCopy.terminal.scannedAdded(product.name))
  }, [])

  function updateQty(productId: string, value: number | ((current: number) => number)) {
    setCart(previous => previous.flatMap(line => {
      if (line.productId !== productId) return [line]
      const qty = typeof value === 'function' ? value(line.qty) : value
      return qty > 0 ? [{ ...line, qty }] : []
    }))
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const raw = searchQuery.trim()
    if (!raw) return
    const normalized = raw.toLocaleLowerCase('id')
    const exactMatch = data.products.find(
      (product) =>
        product.barcode.toLocaleLowerCase('id') === normalized ||
        product.sku.toLocaleLowerCase('id') === normalized,
    )
    const target = exactMatch ?? (filteredProducts.length === 1 ? filteredProducts[0] : null)
    if (target) {
      addProductToCart(target)
      setSearchQuery('')
    }
  }

  const handleHoldDraft = useCallback(() => {
    if (!cartLinesDetailed.length) return
    const saved = api.savePosHoldDraft(session, scope, {
      customerName: selectedCustomer?.name ?? posCopy.cart.anonymousCustomer,
      items: cartLinesDetailed.map((line) => ({ productId: line.productId, qty: line.qty })),
    })
    setCart([])
    setSelectedCustomer(null)
    setStatusMessage(posCopy.cart.draftSavedNotice(saved.label))
    onRefresh()
  }, [api, cartLinesDetailed, onRefresh, scope, selectedCustomer, session])

  const handleOpenPayment = useCallback(() => {
    if (!canCheckout) return
    setDrawer('none')
    setPaymentKey(makeIdempotencyKey('pos'))
  }, [canCheckout])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (paymentKey || drawer !== 'none') return
      if (event.key === 'F2') {
        event.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
      } else if (event.key === 'F4') {
        event.preventDefault()
        setDrawer((current) => (current === 'customer' ? 'none' : 'customer'))
      } else if (event.key === 'F6') {
        event.preventDefault()
        setDrawer((current) => (current === 'drafts' ? 'none' : 'drafts'))
      } else if (event.key === 'F8') {
        event.preventDefault()
        handleHoldDraft()
      } else if (event.key === 'F10') {
        event.preventDefault()
        handleOpenPayment()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [drawer, paymentKey, handleHoldDraft, handleOpenPayment])

  function handleResumeDraft(draft: PosHoldDraft) {
    setCart(draft.items.map((item) => ({ productId: item.productId, qty: item.qty })))
    const matchedCustomer = data.customers.find((c) => c.name === draft.customerName) ?? null
    setSelectedCustomer(matchedCustomer)
    setDrawer('none')
  }

  function handleDeleteDraft(draftId: string) {
    api.deletePosHoldDraft(session, scope, draftId)
    onRefresh()
  }

  function handleCompleteSale(cashTendered: number, simulateNetworkDrop: boolean) {
    if (!paymentKey) return
    const sale = api.completePosDirectSale(session, scope, {
      idempotencyKey: paymentKey,
      customerId: selectedCustomer?.id,
      customerName: selectedCustomer?.name ?? posCopy.cart.anonymousCustomer,
      memberId: selectedCustomer?.memberId,
      items: cartLinesDetailed.map((line) => ({ productId: line.productId, qty: line.qty })),
      cashTendered,
      simulateNetworkDrop,
    })
    setCart([])
    setSelectedCustomer(null)
    setPaymentKey(null)
    onRefresh()
    navigate(workspace(scope.storeId, `pos/sales/${sale.id}/success`))
  }

  function handleCheckPaymentStatus(): boolean {
    if (!paymentKey) return false
    const sale = api.checkPosTransactionStatus(session, scope, paymentKey, 'direct')
    if (!sale) return false
    setCart([])
    setSelectedCustomer(null)
    setPaymentKey(null)
    onRefresh()
    navigate(workspace(scope.storeId, `pos/sales/${sale.id}/success`))
    return true
  }

  return { searchRef, searchQuery, setSearchQuery, viewMode, setViewMode, selectedCategory, setSelectedCategory, selectedCustomer, setSelectedCustomer, drawer, setDrawer, paymentKey, setPaymentKey, statusMessage, lastMatchedSku, categories, filteredProducts, cartLinesDetailed, conflicts, hasConflicts, cartTotal, cartUnits, canCheckout, addProductToCart, updateQty, handleSearchSubmit, handleHoldDraft, handleOpenPayment, handleResumeDraft, handleDeleteDraft, handleCompleteSale, handleCheckPaymentStatus }
}
