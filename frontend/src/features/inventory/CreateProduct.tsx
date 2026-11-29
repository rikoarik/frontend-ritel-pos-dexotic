import { Image as ImageIcon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ApiError,
  type InventoryData,
  type ProductUnitCode,
  type WorkspaceScreenProps,
} from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { inventoryCopy } from '../../copy/inventory'
import { Button, LinkButton, Notice, Page, Panel, Select, workspace } from '../ui'
import { unitCodes } from './presentation'

export function CreateProduct({
  data,
  api,
  session,
  scope,
  onMutate,
}: Readonly<{
  data: InventoryData
  api: WorkspaceScreenProps['api']
  session: WorkspaceScreenProps['session']
  scope: WorkspaceScreenProps['scope']
  onMutate: () => void
}>) {
  const navigate = useNavigate()
  const to = (route: string) => workspace(scope.storeId, route)
  const [sku, setSku] = useState('')
  const [barcode, setBarcode] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState(data.categories[0]?.name ?? '')
  const [unit, setUnit] = useState<ProductUnitCode>('bungkus')
  const [price, setPrice] = useState('')
  const [privateHpp, setPrivateHpp] = useState('')
  const [minStock, setMinStock] = useState('10')
  const [published, setPublished] = useState(true)
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    try {
      const created = api.createProduct(session, scope, {
        sku,
        barcode,
        name,
        category,
        unit,
        price: Number.parseInt(price, 10),
        privateHpp: privateHpp ? Number.parseInt(privateHpp, 10) : 0,
        minStock: Number.parseInt(minStock, 10),
        published,
      })
      onMutate()
      navigate(to(`products/${created.id}`))
    } catch (cause) {
      if (!(cause instanceof ApiError)) throw cause
      setError(cause.message)
    }
  }

  return (
    <Page
      title={inventoryCopy.createProduct.title}
      description={inventoryCopy.createProduct.description}
    >
      <div className="feature-breadcrumb">
        <Link to={to('products')}>{inventoryCopy.createProduct.breadcrumbBack}</Link>
        <span aria-hidden="true">›</span>
        <span>{inventoryCopy.createProduct.title}</span>
      </div>

      <Notice tone="info">
        <strong>{inventoryCopy.createProduct.zeroStockNoticeTitle}</strong>
        <br />
        {inventoryCopy.createProduct.zeroStockNoticeBody}
      </Notice>

      <div className="feature-split">
        <Panel title={inventoryCopy.createProduct.formTitle}>
          <form className="feature-form" onSubmit={handleSubmit}>
            <div className="inv-form-grid">
              <label>
                {inventoryCopy.createProduct.skuLabel}
                <input
                  className="feature-input rp-mono"
                  placeholder={inventoryCopy.createProduct.skuPlaceholder}
                  value={sku}
                  onChange={(event) => setSku(event.currentTarget.value)}
                  required
                />
              </label>
              <label>
                {inventoryCopy.createProduct.barcodeLabel}
                <input
                  className="feature-input rp-mono"
                  placeholder={inventoryCopy.createProduct.barcodePlaceholder}
                  value={barcode}
                  onChange={(event) => setBarcode(event.currentTarget.value)}
                />
              </label>
            </div>

            <label>
              {inventoryCopy.createProduct.nameLabel}
              <input
                className="feature-input"
                placeholder={inventoryCopy.createProduct.namePlaceholder}
                value={name}
                onChange={(event) => setName(event.currentTarget.value)}
                required
              />
            </label>

            <div className="inv-form-grid">
              <label>
                {inventoryCopy.createProduct.categoryLabel}
                <Select
                  className="feature-input"
                  aria-label={inventoryCopy.createProduct.categoryLabel}
                  value={category}
                  options={data.categories.map((cat) => ({ value: cat.name, label: cat.name }))}
                  onChange={setCategory}
                />
              </label>
              <label>
                {inventoryCopy.createProduct.unitLabel}
                <Select
                  className="feature-input"
                  aria-label={inventoryCopy.createProduct.unitLabel}
                  value={unit}
                  options={unitCodes.map((code) => ({ value: code, label: inventoryCopy.units[code] }))}
                  onChange={(value) => setUnit(value as ProductUnitCode)}
                />
              </label>
            </div>

            <div className="inv-form-grid">
              <label>
                {inventoryCopy.createProduct.priceLabel}
                <input
                  className="feature-input rp-numeric"
                  type="number"
                  min={1}
                  step={1}
                  value={price}
                  onChange={(event) => setPrice(event.currentTarget.value)}
                  required
                />
              </label>
              {data.canViewPrivateHpp && (
                <label>
                  {inventoryCopy.createProduct.hppLabel}
                  <input
                    className="feature-input rp-numeric"
                    type="number"
                    min={0}
                    step={1}
                    value={privateHpp}
                    onChange={(event) => setPrivateHpp(event.currentTarget.value)}
                  />
                </label>
              )}
            </div>

            <label>
              {inventoryCopy.createProduct.minStockLabel}
              <input
                className="feature-input rp-numeric"
                type="number"
                min={0}
                step={1}
                value={minStock}
                onChange={(event) => setMinStock(event.currentTarget.value)}
                required
              />
            </label>

            <div className="inv-switch-row">
              <div>
                <strong>{inventoryCopy.createProduct.publishedLabel}</strong>
                <small>{published ? commonCopy.statuses.public : commonCopy.statuses.draft}</small>
              </div>
              <label className="inv-switch-control">
                <input
                  type="checkbox"
                  role="switch"
                  aria-label={inventoryCopy.createProduct.publishedLabel}
                  checked={published}
                  onChange={(event) => setPublished(event.currentTarget.checked)}
                />
              </label>
            </div>

            {error && <Notice tone="error">{error}</Notice>}

            <div className="inv-row-actions">
              <LinkButton to={to('products')}>{commonCopy.actions.cancel}</LinkButton>
              <Button type="submit" primary>
                {inventoryCopy.createProduct.submitAction}
              </Button>
            </div>
          </form>
        </Panel>

        <Panel
          title={inventoryCopy.createProduct.previewTitle}
          description={inventoryCopy.createProduct.previewDescription}
        >
          <div className="inv-barcode-card">
            <span className="inv-thumb inv-thumb--lg" aria-hidden="true">
              <ImageIcon size={28} strokeWidth={1.5} />
            </span>
            <small>{inventoryCopy.createProduct.previewSpec}</small>
          </div>
        </Panel>
      </div>
    </Page>
  )
}

