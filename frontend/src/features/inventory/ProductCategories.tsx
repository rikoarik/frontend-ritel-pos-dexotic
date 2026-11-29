import { useState, type FormEvent } from 'react'
import {
  ApiError,
  type InventoryData,
  type ProductCategory,
  type WorkspaceScreenProps,
} from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { inventoryCopy } from '../../copy/inventory'
import { Badge, Button, Notice, number, Page, Panel, Select, Table } from '../ui'
import { CategoryUnitSubNav } from './InventoryNavigation'

export function ProductCategories({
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
  const [editing, setEditing] = useState<ProductCategory | null>(null)
  const [name, setName] = useState('')
  const [status, setStatus] = useState<'Aktif' | 'Draf'>('Aktif')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  function startEdit(cat: ProductCategory) {
    setEditing(cat)
    setName(cat.name)
    setStatus(cat.status)
    setNotice('')
    setError('')
  }

  function resetForm() {
    setEditing(null)
    setName('')
    setStatus('Aktif')
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    try {
      const saved = api.saveProductCategory(session, scope, {
        id: editing?.id,
        name,
        status,
      })
      onMutate()
      setNotice(inventoryCopy.categories.savedNotice(saved.name))
      resetForm()
    } catch (cause) {
      if (!(cause instanceof ApiError)) throw cause
      setError(cause.message)
    }
  }

  function handleDelete(cat: ProductCategory) {
    setError('')
    setNotice('')
    try {
      api.deleteProductCategory(session, scope, cat.id)
      onMutate()
      setNotice(inventoryCopy.categories.deletedNotice(cat.name))
      if (editing?.id === cat.id) resetForm()
    } catch (cause) {
      if (!(cause instanceof ApiError)) throw cause
      setError(cause.message)
    }
  }

  return (
    <Page title={inventoryCopy.categories.title} description={inventoryCopy.categories.description}>
      <CategoryUnitSubNav storeId={scope.storeId} active="categories" />
      {notice && <Notice key={notice} tone="info"><span role="status">{notice}</span></Notice>}
      {error && <Notice tone="error">{error}</Notice>}

      <div className="feature-split">
        <Panel title={inventoryCopy.categories.tableTitle}>
          <Table
            columns={inventoryCopy.categories.columns}
            rows={data.categories.map((cat) => ({
              id: cat.id,
              cells: [
                <strong key="name">{cat.name}</strong>,
                <Badge key="status" tone={cat.status === 'Aktif' ? 'success' : 'neutral'}>
                  {cat.status}
                </Badge>,
                <span key="count" className="rp-numeric">
                  {inventoryCopy.categories.skuCount(number(cat.productCount))}
                </span>,
                <div key="actions" className="inv-row-actions">
                  <Button onClick={() => startEdit(cat)}>{inventoryCopy.categories.editAction}</Button>
                  <Button
                    variant="destructive"
                    disabled={cat.productCount > 0}
                    title={cat.productCount > 0 ? inventoryCopy.categories.deleteLockedTitle : undefined}
                    onClick={() => handleDelete(cat)}
                  >
                    {inventoryCopy.categories.deleteAction}
                  </Button>
                </div>,
              ],
            }))}
          />
        </Panel>

        <Panel
          title={
            editing
              ? inventoryCopy.categories.formEditTitle(editing.name)
              : inventoryCopy.categories.formCreateTitle
          }
        >
          <form className="feature-form" onSubmit={handleSave}>
            <label>
              {inventoryCopy.categories.nameLabel}
              <input
                className="feature-input"
                placeholder={inventoryCopy.categories.namePlaceholder}
                value={name}
                onChange={(event) => setName(event.currentTarget.value)}
                required
              />
            </label>
            <label>
              {inventoryCopy.categories.statusLabel}
              <Select
                className="feature-input"
                aria-label={inventoryCopy.categories.statusLabel}
                value={status}
                options={[
                  { value: 'Aktif', label: commonCopy.statuses.active },
                  { value: 'Draf', label: commonCopy.statuses.draft },
                ]}
                onChange={(value) => setStatus(value as 'Aktif' | 'Draf')}
              />
            </label>
            <div className="inv-row-actions">
              <Button type="submit" primary>
                {editing ? inventoryCopy.categories.editSubmit : inventoryCopy.categories.createSubmit}
              </Button>
              {editing && <Button onClick={resetForm}>{inventoryCopy.categories.cancelEdit}</Button>}
            </div>
          </form>
        </Panel>
      </div>
    </Page>
  )
}

