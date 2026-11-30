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
import { parseIntegerInRange } from '../../design'
import { Button, FormField, LinkButton, Notice, Page, Panel, Select, workspace } from '../ui'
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
  const [touched, setTouched] = useState({ sku: false, name: false, price: false, minStock: false })
  const [submitted, setSubmitted] = useState(false)

  const skuError =
    (submitted || touched.sku) && !sku.trim()
      ? commonCopy.validation.required(inventoryCopy.createProduct.skuLabel)
      : undefined
  const nameError =
    (submitted || touched.name) && !name.trim()
      ? commonCopy.validation.required(inventoryCopy.createProduct.nameLabel)
      : undefined
  const parsedPrice = parseIntegerInRange(price, 1)
  const priceError =
    submitted || touched.price
      ? !price.trim()
        ? commonCopy.validation.required(inventoryCopy.createProduct.priceLabel)
        : parsedPrice === null
          ? commonCopy.validation.positiveInt(inventoryCopy.createProduct.priceLabel)
          : undefined
      : undefined
  const parsedMinStock = parseIntegerInRange(minStock, 0)
  const minStockError =
    submitted || touched.minStock
      ? !minStock.trim()
        ? commonCopy.validation.required(inventoryCopy.createProduct.minStockLabel)
        : parsedMinStock === null
          ? commonCopy.validation.nonNegativeInt(inventoryCopy.createProduct.minStockLabel)
          : undefined
      : undefined

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitted(true)
    if (!sku.trim() || !name.trim() || parsedPrice === null || parsedMinStock === null) {
      const form = event.currentTarget
      queueMicrotask(() => {
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
      return
    }
    try {
      const created = api.createProduct(session, scope, {
        sku,
        barcode,
        name,
        category,
        unit,
        price: parsedPrice,
        privateHpp: privateHpp ? Number.parseInt(privateHpp, 10) : 0,
        minStock: parsedMinStock,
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
          <form className="feature-form" noValidate onSubmit={handleSubmit}>
            <div className="inv-form-grid">
              <FormField label={inventoryCopy.createProduct.skuLabel} error={skuError} required>
                {(fieldProps) => (
                  <input
                    {...fieldProps}
                    className="feature-input rp-mono"
                    placeholder={inventoryCopy.createProduct.skuPlaceholder}
                    value={sku}
                    onBlur={() => setTouched((current) => ({ ...current, sku: true }))}
                    onChange={(event) => setSku(event.currentTarget.value)}
                    required
                  />
                )}
              </FormField>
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

            <FormField label={inventoryCopy.createProduct.nameLabel} error={nameError} required>
              {(fieldProps) => (
                <input
                  {...fieldProps}
                  className="feature-input"
                  placeholder={inventoryCopy.createProduct.namePlaceholder}
                  value={name}
                  onBlur={() => setTouched((current) => ({ ...current, name: true }))}
                  onChange={(event) => setName(event.currentTarget.value)}
                  required
                />
              )}
            </FormField>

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
              <FormField label={inventoryCopy.createProduct.priceLabel} error={priceError} required>
                {(fieldProps) => (
                  <input
                    {...fieldProps}
                    className="feature-input rp-numeric"
                    type="number"
                    min={1}
                    step={1}
                    value={price}
                    onBlur={() => setTouched((current) => ({ ...current, price: true }))}
                    onChange={(event) => setPrice(event.currentTarget.value)}
                    required
                  />
                )}
              </FormField>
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

            <FormField label={inventoryCopy.createProduct.minStockLabel} error={minStockError} required>
              {(fieldProps) => (
                <input
                  {...fieldProps}
                  className="feature-input rp-numeric"
                  type="number"
                  min={0}
                  step={1}
                  value={minStock}
                  onBlur={() => setTouched((current) => ({ ...current, minStock: true }))}
                  onChange={(event) => setMinStock(event.currentTarget.value)}
                  required
                />
              )}
            </FormField>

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

