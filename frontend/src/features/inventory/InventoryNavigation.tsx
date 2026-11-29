import { BookOpen, Boxes, ClipboardCheck, Layers, Package } from 'lucide-react'
import { Link } from 'react-router-dom'
import { inventoryCopy } from '../../copy/inventory'
import { workspace } from '../ui'
import { iconProps } from './presentation'

export function InventoryTopNav({ storeId, section }: Readonly<{ storeId: string; section: string }>) {
  const to = (route: string) => workspace(storeId, route)
  const isCategoriesOrUnits = section === 'products/categories' || section === 'products/units'
  const isProducts = section === 'products' || (section.startsWith('products/') && !isCategoriesOrUnits)
  const isLedger = section === 'inventory/ledger'
  const isStocktakes = section === 'inventory/stocktakes' || section.startsWith('inventory/stocktakes/')
  const isBalances =
    section === 'inventory' || (section.startsWith('inventory/') && !isLedger && !isStocktakes)

  const items = [
    { key: 'products', to: to('products'), label: inventoryCopy.nav.directory, active: isProducts, Icon: Package },
    { key: 'categories', to: to('products/categories'), label: inventoryCopy.nav.categoriesAndUnits, active: isCategoriesOrUnits, Icon: Layers },
    { key: 'balances', to: to('inventory'), label: inventoryCopy.nav.balances, active: isBalances, Icon: Boxes },
    { key: 'ledger', to: to('inventory/ledger'), label: inventoryCopy.nav.ledger, active: isLedger, Icon: BookOpen },
    { key: 'stocktakes', to: to('inventory/stocktakes'), label: inventoryCopy.nav.stocktakes, active: isStocktakes, Icon: ClipboardCheck },
  ] as const

  return (
    <nav className="inv-top-nav" aria-label={inventoryCopy.nav.ariaLabel}>
      {items.map(({ key, to: href, label, active, Icon }) => (
        <Link key={key} to={href} aria-current={active ? 'page' : undefined}>
          <Icon {...iconProps} />
          {label}
        </Link>
      ))}
    </nav>
  )
}

export function CategoryUnitSubNav({ storeId, active }: Readonly<{ storeId: string; active: 'categories' | 'units' }>) {
  return (
    <nav className="inv-sub-nav" aria-label={inventoryCopy.subNav.ariaLabel}>
      <Link to={workspace(storeId, 'products/categories')} aria-current={active === 'categories' ? 'page' : undefined}>
        {inventoryCopy.subNav.categories}
      </Link>
      <Link to={workspace(storeId, 'products/units')} aria-current={active === 'units' ? 'page' : undefined}>
        {inventoryCopy.subNav.units}
      </Link>
    </nav>
  )
}

