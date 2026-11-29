import { Image as ImageIcon, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { type InventoryData } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { inventoryCopy } from '../../copy/inventory'
import { Badge, Button, LinkButton, number, Page, Panel, rupiah, Search, Select, Table, useFilter, workspace } from '../ui'
import { iconProps, StockStatusBadge } from './presentation'

export function ProductDirectory({ data, storeId }: Readonly<{ data: InventoryData; storeId: string }>) {
  const { query, setQuery, matches } = useFilter()
  const [categoryFilter, setCategoryFilter] = useState('')
  const [pubFilter, setPubFilter] = useState<'all' | 'public' | 'draft'>('all')
  const to = (route: string) => workspace(storeId, route)

  const filtered = data.products.filter((product) => {
    const queryOk = !query.trim() || matches(product.name, product.sku, product.barcode, product.category)
    const categoryOk = !categoryFilter || product.category === categoryFilter
    const pubOk =
      pubFilter === 'all' ||
      (pubFilter === 'public' && product.published) ||
      (pubFilter === 'draft' && !product.published)
    return queryOk && categoryOk && pubOk
  })

  const hasFilters = Boolean(query.trim() || categoryFilter || pubFilter !== 'all')
  const columns = data.canViewPrivateHpp
    ? inventoryCopy.directory.columnsWithHpp
    : inventoryCopy.directory.columnsWithoutHpp

  return (
    <Page
      title={inventoryCopy.directory.title}
      description={inventoryCopy.directory.description}
      actions={
        <>
          {data.canViewPrivateHpp && <Badge tone="info">{inventoryCopy.directory.privateHppBadge}</Badge>}
          <LinkButton to={to('products/new')} primary>
            <Plus {...iconProps} />
            {inventoryCopy.directory.addAction}
          </LinkButton>
        </>
      }
    >
      <Panel>
        <div className="inv-toolbar">
          <div className="inv-filter-group">
            <Search value={query} onChange={setQuery} label={inventoryCopy.directory.searchPlaceholder} />
            <Select
              className="feature-input"
              aria-label={inventoryCopy.directory.categoryFilterAria}
              value={categoryFilter}
              options={[
                { value: '', label: inventoryCopy.directory.allCategories },
                ...data.categories.map((cat) => ({ value: cat.name, label: cat.name })),
              ]}
              onChange={setCategoryFilter}
            />
            <Select
              className="feature-input"
              aria-label={inventoryCopy.directory.publicationFilterAria}
              value={pubFilter}
              options={[
                { value: 'all', label: commonCopy.statuses.all },
                { value: 'public', label: commonCopy.statuses.public },
                { value: 'draft', label: commonCopy.statuses.draft },
              ]}
              onChange={(value) => setPubFilter(value as 'all' | 'public' | 'draft')}
            />
          </div>
          {hasFilters && (
            <Button
              onClick={() => {
                setQuery('')
                setCategoryFilter('')
                setPubFilter('all')
              }}
            >
              {commonCopy.actions.resetFilter}
            </Button>
          )}
        </div>

        <Table
          columns={columns}
          empty={inventoryCopy.directory.empty}
          rows={filtered.map((product) => {
            const cells = [
              <span key="sku" className="rp-mono">{product.sku}</span>,
              <span key="barcode" className="rp-mono">{product.barcode || commonCopy.dash}</span>,
              <div key="product" className="inv-product-cell">
                <span className="inv-thumb inv-thumb--sm" aria-hidden="true">
                  <ImageIcon {...iconProps} />
                </span>
                <div className="inv-product-meta">
                  <strong>{product.name}</strong>
                  <small>{product.category}</small>
                </div>
              </div>,
              <span key="unit">{product.unit}</span>,
              <span key="price" className="rp-numeric">{rupiah(product.price)}</span>,
              ...(data.canViewPrivateHpp
                ? [<span key="hpp" className="rp-numeric">{rupiah(product.privateHpp)}</span>]
                : []),
              <div key="sellable" className="inv-row-actions">
                <span className="rp-numeric">
                  {inventoryCopy.directory.qtyUnit(number(product.sellable), product.unit)}
                </span>
                <StockStatusBadge product={product} />
              </div>,
              <Badge key="pub" tone={product.published ? 'success' : 'neutral'}>
                {product.published ? commonCopy.statuses.public : commonCopy.statuses.draft}
              </Badge>,
              <Link key="action" to={to(`products/${product.id}`)}>
                {commonCopy.actions.detail}
              </Link>,
            ]
            return { id: product.id, cells }
          })}
        />

        <div className="inv-pagination">
          <span>{commonCopy.pagination.summary(filtered.length, data.products.length, inventoryCopy.directory.entityLabel)}</span>
          <span>{commonCopy.pagination.pageOne}</span>
        </div>
      </Panel>
    </Page>
  )
}

