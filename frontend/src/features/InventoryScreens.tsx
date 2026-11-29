import { useState } from 'react'
import { type WorkspaceScreenProps } from '../application/contracts'
import { commonCopy } from '../copy/common'
import './inventory.css'
import { BalanceDetail } from './inventory/BalanceDetail'
import { CreateProduct } from './inventory/CreateProduct'
import { CreateStocktakeDraft } from './inventory/CreateStocktakeDraft'
import { DamagedGoods } from './inventory/DamagedGoods'
import { GuardedAdjustmentDialog } from './inventory/GuardedAdjustmentDialog'
import { InventoryBalances } from './inventory/InventoryBalances'
import { InventoryTopNav } from './inventory/InventoryNavigation'
import { LowStockAlerts } from './inventory/LowStockAlerts'
import { ProductCategories } from './inventory/ProductCategories'
import { ProductDetail } from './inventory/ProductDetail'
import { ProductDirectory } from './inventory/ProductDirectory'
import { ProductUnits } from './inventory/ProductUnits'
import { StockLedgerView } from './inventory/StockLedgerView'
import { StocktakeDetail } from './inventory/StocktakeDetail'
import { StocktakesList } from './inventory/StocktakesList'
import { Missing, workspace } from './ui'

export function InventoryScreens({ section, session, api, scope }: WorkspaceScreenProps) {
  const [, setVersion] = useState(0)
  const [adjustDialog, setAdjustDialog] = useState<{ open: boolean; productId?: string }>({ open: false })
  const refresh = () => setVersion((v) => v + 1)
  const data = api.inventory(session, scope)
  const storeId = scope.storeId

  function openAdjust(productId?: string) {
    setAdjustDialog({ open: true, productId })
  }

  let screen: React.ReactNode
  if (section === 'products') {
    screen = <ProductDirectory data={data} storeId={storeId} />
  } else if (section === 'products/new') {
    screen = <CreateProduct data={data} api={api} session={session} scope={scope} onMutate={refresh} />
  } else if (section === 'products/categories') {
    screen = <ProductCategories data={data} api={api} session={session} scope={scope} onMutate={refresh} />
  } else if (section === 'products/units') {
    screen = <ProductUnits data={data} storeId={storeId} />
  } else if (section.startsWith('products/')) {
    const productId = section.slice('products/'.length)
    screen = (
      <ProductDetail
        key={productId}
        data={data}
        productId={productId}
        api={api}
        session={session}
        scope={scope}
        onMutate={refresh}
      />
    )
  } else if (section === 'inventory') {
    screen = <InventoryBalances data={data} storeId={storeId} onOpenAdjust={openAdjust} />
  } else if (section === 'inventory/ledger') {
    screen = <StockLedgerView data={data} />
  } else if (section === 'inventory/low-stock') {
    screen = <LowStockAlerts data={data} storeId={storeId} />
  } else if (section === 'inventory/damaged') {
    screen = <DamagedGoods data={data} onOpenAdjust={openAdjust} />
  } else if (section === 'inventory/stocktakes') {
    screen = <StocktakesList data={data} storeId={storeId} />
  } else if (section === 'inventory/stocktakes/new') {
    screen = <CreateStocktakeDraft data={data} api={api} session={session} scope={scope} onMutate={refresh} />
  } else if (section.startsWith('inventory/stocktakes/')) {
    const stocktakeId = section.slice('inventory/stocktakes/'.length)
    screen = <StocktakeDetail data={data} stocktakeId={stocktakeId} session={session} storeId={storeId} />
  } else if (section.startsWith('inventory/')) {
    const productId = section.slice('inventory/'.length)
    screen = <BalanceDetail data={data} productId={productId} storeId={storeId} />
  } else {
    screen = <Missing back={workspace(storeId, 'products')} label={commonCopy.actions.backToList} />
  }

  return (
    <div className="feature-stack">
      <InventoryTopNav storeId={storeId} section={section} />
      {screen}
      {adjustDialog.open && (
        <GuardedAdjustmentDialog
          products={data.products}
          initialProductId={adjustDialog.productId}
          onClose={() => setAdjustDialog({ open: false })}
        />
      )}
    </div>
  )
}

