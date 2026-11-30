import { useState } from 'react'
import type { CartMergeResolution, CustomerCartLineInput, CustomerCartView } from '../../application/contracts'
import { customerCheckoutCopy as copy } from '../../copy/customerCheckout'
import { Button } from '../../design/components'
import type { PublicProductView, PublicStoreView } from './types'
import './storefront.css'

export type CartMergeScreenProps = Readonly<{
  store: PublicStoreView
  products: readonly PublicProductView[]
  guestLines: readonly CustomerCartLineInput[]
  accountCart: CustomerCartView
  notice: string
  onMerge: (resolutions: Readonly<Record<string, CartMergeResolution>>) => CustomerCartView | null
  onBack: () => void
  onContinue: () => void
}>

export function CartMergeScreen({ store, products, guestLines, accountCart, notice, onMerge, onBack, onContinue }: CartMergeScreenProps) {
  const [resolutions, setResolutions] = useState<Record<string, CartMergeResolution>>({})
  const [localNotice, setNotice] = useState('')
  const ids = [...new Set([...guestLines.map((line) => line.productId), ...accountCart.lines.map((line) => line.productId)])]
  const rows = ids.map((id) => {
    const account = accountCart.lines.find((line) => line.productId === id)
    const guest = guestLines.filter((line) => line.productId === id).reduce((sum, line) => sum + line.quantity, 0)
    const strategy = resolutions[id]
    return { id, name: account?.name ?? products.find((product) => product.id === id)?.name ?? copy.unavailableProductName, guest, account: account?.quantity ?? 0, strategy,
      result: guest && account ? strategy === 'sum' ? guest + account.quantity : strategy === 'guest' ? guest : strategy === 'account' ? account.quantity : null : guest || account?.quantity || 0 }
  })
  const unresolved = rows.some((row) => row.guest && row.account && !row.strategy)
  function merge() {
    try {
      if (unresolved || accountCart.storeId !== store.id) { setNotice(copy.mergeChoiceRequired); return }
      const result = onMerge(resolutions)
      if (result) onContinue()
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : copy.mergeConflict)
    }
  }
  return <main className="storefront-simple-page customer-checkout">
    <header className="storefront-simple-heading"><h1>{copy.mergeTitle}</h1><p>{copy.mergeIntro}</p></header>
    <section className="customer-checkout-summary"><h2>{store.name}</h2>
      {rows.map((row) => <div className="customer-merge-row" key={row.id}><strong>{row.name}</strong><p>{copy.mergeGuest}: {row.guest} · {copy.mergeAccount}: {row.account}</p>
        {!!row.guest && !!row.account && <label>{copy.mergeStrategy}<select aria-label={`${copy.mergeStrategy}: ${row.name}`} value={row.strategy ?? ''} onChange={(event) => setResolutions({ ...resolutions, [row.id]: event.currentTarget.value as CartMergeResolution })}>
          <option value="" disabled>{copy.chooseStrategy}</option><option value="sum">{copy.strategySum}</option><option value="guest">{copy.strategyGuest}</option><option value="account">{copy.strategyAccount}</option>
        </select></label>}
        <p>{copy.mergeResult}: {row.result ?? '—'}</p></div>)}
    </section>
    {(notice || localNotice) && <p className="storefront-inline-error" role="alert">{notice || localNotice}</p>}
    <div className="customer-checkout-actions"><Button variant="secondary" onClick={onBack}>{copy.backToCart}</Button><Button variant="primary" disabled={unresolved || !guestLines.length} onClick={merge}>{copy.mergeConfirm}</Button></div>
  </main>
}
