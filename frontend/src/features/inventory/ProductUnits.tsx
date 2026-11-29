import { type InventoryData } from '../../application/contracts'
import { inventoryCopy } from '../../copy/inventory'
import { Badge, Notice, Page, Panel, Table, number } from '../ui'
import { CategoryUnitSubNav } from './InventoryNavigation'

export function ProductUnits({ data, storeId }: Readonly<{ data: InventoryData; storeId: string }>) {
  const totalUnitSkus = data.units.reduce((sum, item) => sum + item.productCount, 0)

  return (
    <Page title={inventoryCopy.unitsPage.title} description={inventoryCopy.unitsPage.description}>
      <CategoryUnitSubNav storeId={storeId} active="units" />

      <div className="feature-split">
        <Panel title={inventoryCopy.unitsPage.tableTitle}>
          <Table
            columns={inventoryCopy.unitsPage.columns}
            rows={data.units.map((unit) => ({
              id: unit.code,
              cells: [
                <span key="code" className="rp-mono">{unit.code}</span>,
                <strong key="label">{unit.label}</strong>,
                <span key="note">{unit.packagingNote}</span>,
                <span key="count" className="rp-numeric">
                  {inventoryCopy.categories.skuCount(number(unit.productCount))}
                </span>,
              ],
            }))}
          />
          <div className="inv-pagination">
            <strong>{inventoryCopy.unitsPage.totalSummary(number(totalUnitSkus))}</strong>
          </div>
        </Panel>

        <Panel
          title={inventoryCopy.unitsPage.policyTitle}
          actions={<Badge tone="warning">{inventoryCopy.unitsPage.policyBadge}</Badge>}
        >
          <Notice tone="warning">{inventoryCopy.unitsPage.policyNotice}</Notice>

          <div className="inv-switch-row">
            <div>
              <strong>{inventoryCopy.unitsPage.wholesaleLabel}</strong>
              <small>{inventoryCopy.unitsPage.wholesaleDesc}</small>
            </div>
            <label className="inv-switch-control">
              <input
                type="checkbox"
                role="switch"
                aria-label={inventoryCopy.unitsPage.wholesaleLabel}
                checked={false}
                disabled
                onChange={() => undefined}
              />
            </label>
          </div>

          <div className="inv-switch-row">
            <div>
              <strong>{inventoryCopy.unitsPage.decimalLabel}</strong>
              <small>{inventoryCopy.unitsPage.decimalDesc}</small>
            </div>
            <label className="inv-switch-control">
              <input
                type="checkbox"
                role="switch"
                aria-label={inventoryCopy.unitsPage.decimalLabel}
                checked={false}
                disabled
                onChange={() => undefined}
              />
            </label>
          </div>
        </Panel>
      </div>
    </Page>
  )
}

