import { Barcode, Image as ImageIcon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, type InventoryData, type WorkspaceScreenProps } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { inventoryCopy } from '../../copy/inventory'
import { parseIntegerInRange } from '../../design'
import { Badge, Button, FormField, LinkButton, Missing, Notice, number, Page, Panel, rupiah, Select, Tabs, workspace } from '../ui'
import { barcodePattern, iconProps, unitCodes } from './presentation'

export function ProductDetail({
  data,
  productId,
  api,
  session,
  scope,
  onMutate,
}: Readonly<{
  data: InventoryData
  productId: string
  api: WorkspaceScreenProps['api']
  session: WorkspaceScreenProps['session']
  scope: WorkspaceScreenProps['scope']
  onMutate: () => void
}>) {
  const to = (route: string) => workspace(scope.storeId, route)
  const product = data.products.find((p) => p.id === productId)
  const [tab, setTab] = useState<string>(inventoryCopy.productDetail.tabInfo)
  const [name, setName] = useState(product?.name ?? '')
  const [category, setCategory] = useState(product?.category ?? '')
  const [price, setPrice] = useState(product ? String(product.price) : '')
  const [privateHpp, setPrivateHpp] = useState(product ? String(product.privateHpp) : '')
  const [minStock, setMinStock] = useState(product ? String(product.minStock) : '0')
  const [published, setPublished] = useState(product?.published ?? true)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [touched, setTouched] = useState({ name: false, price: false, minStock: false })
  const [submitted, setSubmitted] = useState(false)

  if (!product) {
    return <Missing back={to('products')} label={commonCopy.actions.backToList} />
  }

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
  const parsedMinStock = parseIntegerInRange(minStock || '0', 0)
  const minStockError =
    (submitted || touched.minStock) && minStock.trim() && parsedMinStock === null
      ? commonCopy.validation.nonNegativeInt(inventoryCopy.createProduct.minStockLabel)
      : undefined

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!product) return
    setError('')
    setSaved(false)
    setSubmitted(true)
    if (!name.trim() || parsedPrice === null || (minStock.trim() && parsedMinStock === null)) {
      const form = event.currentTarget
      queueMicrotask(() => {
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
      return
    }
    try {
      api.updateProduct(session, scope, product.id, {
        name,
        category,
        price: parsedPrice,
        privateHpp: data.canViewPrivateHpp ? Number.parseInt(privateHpp || '0', 10) : undefined,
        minStock: parsedMinStock ?? 0,
        published,
      })
      onMutate()
      setSaved(true)
    } catch (cause) {
      if (!(cause instanceof ApiError)) throw cause
      setError(cause.message)
    }
  }

  return (
    <Page
      title={product.name}
      description={inventoryCopy.productDetail.skuPrefix(product.sku)}
      actions={
        <Badge tone={product.published ? 'success' : 'neutral'}>
          {product.published ? commonCopy.statuses.public : commonCopy.statuses.draft}
        </Badge>
      }
    >
      <div className="feature-breadcrumb">
        <Link to={to('products')}>{inventoryCopy.productDetail.breadcrumbBack}</Link>
        <span aria-hidden="true">›</span>
        <span className="rp-mono">{product.sku}</span>
      </div>

      <Tabs
        items={[inventoryCopy.productDetail.tabInfo, inventoryCopy.productDetail.tabMedia]}
        selected={tab}
        onSelect={setTab}
        label={inventoryCopy.productDetail.tabsAria}
      />

      {tab === inventoryCopy.productDetail.tabInfo ? (
        <div className="feature-split">
          <Panel title={inventoryCopy.productDetail.tabInfo}>
            <Notice tone="info">
              <strong>{inventoryCopy.productDetail.priceNoticeTitle}</strong>
              <br />
              {inventoryCopy.productDetail.priceNoticeBody}
            </Notice>

            {product.hasLedger && (
              <Notice tone="warning">{inventoryCopy.productDetail.lockedLedgerNotice}</Notice>
            )}

            <form className="feature-form" noValidate onSubmit={handleSave} onChange={() => setSaved(false)}>
              <div className="inv-form-grid">
                <label>
                  {inventoryCopy.createProduct.skuLabel}
                  <input
                    className="feature-input rp-mono"
                    value={product.sku}
                    readOnly
                    disabled={product.hasLedger}
                  />
                </label>
                <label>
                  {inventoryCopy.createProduct.unitLabel}
                  <Select
                    className="feature-input"
                    aria-label={inventoryCopy.createProduct.unitLabel}
                    value={product.unit}
                    disabled={product.hasLedger}
                    options={unitCodes.map((code) => ({ value: code, label: inventoryCopy.units[code] }))}
                    onChange={() => undefined}
                  />
                </label>
              </div>

              <FormField label={inventoryCopy.createProduct.nameLabel} error={nameError} required>
                {(fieldProps) => (
                  <input
                    {...fieldProps}
                    className="feature-input"
                    value={name}
                    onBlur={() => setTouched((current) => ({ ...current, name: true }))}
                    onChange={(event) => setName(event.currentTarget.value)}
                    required
                  />
                )}
              </FormField>

              <label>
                {inventoryCopy.createProduct.categoryLabel}
                <Select
                  className="feature-input"
                  aria-label={inventoryCopy.createProduct.categoryLabel}
                  value={category}
                  options={data.categories.map((cat) => ({ value: cat.name, label: cat.name }))}
                  onChange={(value) => {
                    setCategory(value)
                    setSaved(false)
                  }}
                />
              </label>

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

              <FormField label={inventoryCopy.createProduct.minStockLabel} error={minStockError}>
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
              {saved && <Notice tone="success">{inventoryCopy.productDetail.savedNotice}</Notice>}

              <div className="inv-row-actions">
                <Button type="submit" primary>
                  {commonCopy.actions.saveChanges}
                </Button>
              </div>
            </form>
          </Panel>

          <Panel
            title={inventoryCopy.productDetail.balanceCardTitle}
            description={inventoryCopy.productDetail.balanceCardDesc}
          >
            <dl className="inv-kv-list">
              <div>
                <dt>{inventoryCopy.productDetail.physicalLabel}</dt>
                <dd className="rp-numeric">{inventoryCopy.directory.qtyUnit(number(product.physical), product.unit)}</dd>
              </div>
              <div>
                <dt>{inventoryCopy.productDetail.reservedLabel}</dt>
                <dd className="rp-numeric">{inventoryCopy.directory.qtyUnit(number(product.reserved), product.unit)}</dd>
              </div>
              <div>
                <dt>{inventoryCopy.productDetail.sellableLabel}</dt>
                <dd className="rp-numeric">{inventoryCopy.directory.qtyUnit(number(product.sellable), product.unit)}</dd>
              </div>
              <div>
                <dt>{inventoryCopy.productDetail.damagedLabel}</dt>
                <dd className="rp-numeric">{inventoryCopy.directory.qtyUnit(number(product.damaged), product.unit)}</dd>
              </div>
            </dl>
            <div className="inv-row-actions">
              <LinkButton to={to(`inventory/${product.id}`)}>{inventoryCopy.productDetail.openBalanceDetail}</LinkButton>
              <LinkButton to={to('inventory/ledger')}>{inventoryCopy.productDetail.openLedger}</LinkButton>
            </div>
          </Panel>
        </div>
      ) : (
        <div className="feature-split">
          <Panel
            title={inventoryCopy.productDetail.barcodeLabelTitle}
            description={inventoryCopy.productDetail.barcodeLabelDesc}
          >
            <div className="inv-barcode-card">
              <strong>{product.name}</strong>
              <span className="rp-numeric">{rupiah(product.price)}</span>
              <div className="inv-barcode-bars" aria-hidden="true">
                {barcodePattern.map((wide, idx) => (
                  <span
                    key={idx}
                    className={`inv-barcode-bar ${wide ? 'inv-barcode-bar--wide' : ''}`}
                  />
                ))}
              </div>
              <span className="rp-mono">
                <Barcode {...iconProps} /> {product.barcode || inventoryCopy.productDetail.barcodeMissing}
              </span>
              <small className="rp-mono">
                {inventoryCopy.productDetail.skuPrefix(product.sku)} · {inventoryCopy.productDetail.unitPrefix(product.unit)}
              </small>
            </div>
          </Panel>

          <Panel
            title={inventoryCopy.productDetail.mediaFallbackTitle}
            description={inventoryCopy.productDetail.mediaFallbackDesc}
          >
            <div className="inv-row-actions">
              <span className="inv-thumb inv-thumb--sm" aria-hidden="true">
                <ImageIcon {...iconProps} />
              </span>
              <small>{inventoryCopy.productDetail.mediaSizeTable}</small>
            </div>
            <div className="inv-row-actions">
              <span className="inv-thumb inv-thumb--lg" aria-hidden="true">
                <ImageIcon size={28} strokeWidth={1.5} />
              </span>
              <small>{inventoryCopy.productDetail.mediaSizeDetail}</small>
            </div>
          </Panel>
        </div>
      )}
    </Page>
  )
}

