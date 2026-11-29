import { Minus, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError, type InventoryData, type WorkspaceScreenProps } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { inventoryCopy } from '../../copy/inventory'
import { Button, LinkButton, Notice, number, Page, Panel, Select, workspace } from '../ui'
import { iconProps } from './presentation'

export function CreateStocktakeDraft({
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
  const initialProduct = data.products[0]
  const [productId, setProductId] = useState(initialProduct?.id ?? '')
  const [counted, setCounted] = useState(initialProduct ? String(initialProduct.physical) : '0')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const selectedProduct = data.products.find((p) => p.id === productId) ?? initialProduct
  const parsedCounted = Number.parseInt(counted, 10)
  const belowFloor =
    Boolean(selectedProduct) && Number.isInteger(parsedCounted) && parsedCounted < selectedProduct.reserved

  function handleProductChange(nextId: string) {
    setProductId(nextId)
    const nextProduct = data.products.find((p) => p.id === nextId)
    if (nextProduct) setCounted(String(nextProduct.physical))
    setError('')
  }

  function stepCount(delta: number) {
    const base = Number.isInteger(parsedCounted) ? parsedCounted : 0
    setCounted(String(Math.max(0, base + delta)))
    setError('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedProduct) return
    setError('')
    try {
      const created = api.createStocktakeDraft(session, scope, {
        productId: selectedProduct.id,
        countedPhysical: Number.parseInt(counted, 10),
        note,
      })
      onMutate()
      navigate(to(`inventory/stocktakes/${created.id}`))
    } catch (cause) {
      if (!(cause instanceof ApiError)) throw cause
      setError(cause.message)
    }
  }

  return (
    <Page title={inventoryCopy.stocktakeNew.title} description={inventoryCopy.stocktakeNew.description}>
      <div className="feature-breadcrumb">
        <Link to={to('inventory/stocktakes')}>{inventoryCopy.stocktakeNew.breadcrumbBack}</Link>
        <span aria-hidden="true">›</span>
        <span>{inventoryCopy.stocktakeNew.title}</span>
      </div>

      <Notice tone="info">
        <strong>{inventoryCopy.stocktakeNew.guardNoticeTitle}</strong>
        <br />
        {inventoryCopy.stocktakeNew.guardNoticeBody}
      </Notice>

      <div className="feature-split">
        <Panel>
          <form className="feature-form" onSubmit={handleSubmit}>
            <label>
              {inventoryCopy.stocktakeNew.productLabel}
              <Select
                className="feature-input"
                aria-label={inventoryCopy.stocktakeNew.productLabel}
                value={productId}
                options={data.products.map((product) => ({
                  value: product.id,
                  label: `${product.sku} · ${product.name}`,
                }))}
                onChange={handleProductChange}
              />
            </label>

            <div className="rp-field">
              <label htmlFor="inv-stocktake-counted">{inventoryCopy.stocktakeNew.countedLabel}</label>
              <div className="inv-stepper">
                <Button
                  aria-label={inventoryCopy.stocktakeNew.decrementAria}
                  onClick={() => stepCount(-1)}
                >
                  <Minus {...iconProps} />
                </Button>
                <input
                  id="inv-stocktake-counted"
                  className="feature-input rp-numeric"
                  type="number"
                  min={0}
                  step={1}
                  value={counted}
                  onChange={(event) => setCounted(event.currentTarget.value)}
                  required
                />
                <Button
                  aria-label={inventoryCopy.stocktakeNew.incrementAria}
                  onClick={() => stepCount(1)}
                >
                  <Plus {...iconProps} />
                </Button>
              </div>
            </div>

            {selectedProduct && belowFloor && (
              <Notice tone="warning">
                {inventoryCopy.stocktakeNew.reservationFloorWarning(
                  number(selectedProduct.reserved),
                  selectedProduct.unit,
                )}
              </Notice>
            )}

            <label>
              {inventoryCopy.stocktakeNew.noteLabel}
              <textarea
                className="feature-input"
                placeholder={inventoryCopy.stocktakeNew.notePlaceholder}
                value={note}
                onChange={(event) => setNote(event.currentTarget.value)}
              />
            </label>

            {error && <Notice tone="error">{error}</Notice>}

            <div className="inv-row-actions">
              <LinkButton to={to('inventory/stocktakes')}>{commonCopy.actions.cancel}</LinkButton>
              <Button type="submit" primary>
                {inventoryCopy.stocktakeNew.submitAction}
              </Button>
            </div>
          </form>
        </Panel>

        {selectedProduct && (
          <Panel title={inventoryCopy.stocktakeNew.currentSummaryTitle}>
            <dl className="inv-kv-list">
              <div>
                <dt>{inventoryCopy.productDetail.physicalLabel}</dt>
                <dd className="rp-numeric">
                  {inventoryCopy.directory.qtyUnit(number(selectedProduct.physical), selectedProduct.unit)}
                </dd>
              </div>
              <div>
                <dt>{inventoryCopy.productDetail.reservedLabel}</dt>
                <dd className="rp-numeric">
                  {inventoryCopy.directory.qtyUnit(number(selectedProduct.reserved), selectedProduct.unit)}
                </dd>
              </div>
              <div>
                <dt>{inventoryCopy.productDetail.sellableLabel}</dt>
                <dd className="rp-numeric">
                  {inventoryCopy.directory.qtyUnit(number(selectedProduct.sellable), selectedProduct.unit)}
                </dd>
              </div>
            </dl>
          </Panel>
        )}
      </div>
    </Page>
  )
}

