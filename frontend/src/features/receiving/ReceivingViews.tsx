import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { commonCopy } from '../../copy/common'
import { receivingCopy } from '../../copy/receiving'
import { Badge, Button, LinkButton, Notice, Page, Panel, Search, Table, workspace } from '../ui'
import type { Session, StoreScope } from '../../application/contracts'
import type { ReceivingDocumentView, ReceivingViewApi, ReceivingViewData } from './types'
import './receiving.css'

const money = (value: number) => `Rp ${new Intl.NumberFormat('id-ID').format(value)}`

export function ReceivingList({ data, storeId }: Readonly<{ data: ReceivingViewData; storeId: string }>) {
  const [status, setStatus] = useState<(typeof receivingCopy.list.filters)[number]>('Semua')
  const [query, setQuery] = useState('')
  const docs = data.documents.filter((doc) => (status === 'Semua' || doc.status === status)
    && `${doc.id} ${doc.deliveryNote} ${doc.supplierName}`.toLocaleLowerCase('id').includes(query.trim().toLocaleLowerCase('id')))
  return <Page title={receivingCopy.list.title} description={receivingCopy.list.description}
    actions={<LinkButton to={workspace(storeId, 'receipts/new')} primary>{receivingCopy.list.create}</LinkButton>}>
    <div className="receiving-toolbar">
      <Search value={query} onChange={setQuery} label={receivingCopy.list.search} />
      <div className="feature-tabs" role="group" aria-label={receivingCopy.list.filterAria}>
        {receivingCopy.list.filters.map((filter) => <button type="button" key={filter} aria-pressed={status === filter} onClick={() => setStatus(filter)}>{filter}</button>)}
      </div>
    </div>
    <Panel>
      <Table columns={receivingCopy.list.columns} empty={receivingCopy.list.empty} rows={docs.map((doc) => ({
        id: doc.id,
        cells: [<Link key="id" className="rp-mono" to={workspace(storeId, `receipts/${doc.id}`)}>{doc.id}</Link>, doc.supplierName,
          doc.receivedAt, <Badge key="status" tone={doc.status === 'Tercatat' ? 'success' : 'warning'}>{doc.status}</Badge>,
          doc.summary ?? `${doc.lines.length} barang`],
      }))} />
      <p className="receiving-count">{receivingCopy.list.count(docs.length)}</p>
    </Panel>
  </Page>
}

export function ReceivingDraft({ data, api, session, scope }: Readonly<{ data: ReceivingViewData; api: ReceivingViewApi; session: Session; scope: StoreScope }>) {
  const navigate = useNavigate()
  const [supplierId, setSupplierId] = useState(data.suppliers[0]?.id ?? '')
  const [deliveryNote, setDeliveryNote] = useState('')
  const [receivedAt, setReceivedAt] = useState('2026-11-27')
  const [lines, setLines] = useState(data.products.slice(0, 1).map((product) => ({ productId: product.id, deliveredQty: 0, inspectedQty: 0, acceptedQty: 0, rejectedQty: 0, unitCost: product.privateHpp ?? 0 })))
  const [error, setError] = useState('')
  const [confirmLeave, setConfirmLeave] = useState(false)
  const leaveDialog = useRef<HTMLDialogElement>(null)
  const leaveTrigger = useRef<HTMLButtonElement>(null)
  const dirty = Boolean(deliveryNote.trim()) || lines.some((line) => line.deliveredQty > 0 || line.inspectedQty > 0 || line.acceptedQty > 0 || line.rejectedQty > 0)
  useEffect(() => {
    if (confirmLeave) leaveDialog.current?.showModal()
    else if (leaveDialog.current?.open) leaveDialog.current.close()
  }, [confirmLeave])
  function cancelDraft() {
    if (dirty) setConfirmLeave(true)
    else navigate(workspace(scope.storeId, 'receipts'))
  }
  const invalid = !supplierId || !deliveryNote.trim() || lines.length === 0 || lines.some((line) => line.deliveredQty < 0 || line.inspectedQty < 0 || line.acceptedQty < 0 || line.rejectedQty < 0 || line.inspectedQty !== line.acceptedQty + line.rejectedQty || line.deliveredQty !== line.inspectedQty)
  const products = new Map(data.products.map((product) => [product.id, product]))
  function update(index: number, key: 'deliveredQty' | 'inspectedQty' | 'acceptedQty' | 'rejectedQty' | 'unitCost', value: number) {
    setLines((old) => old.map((line, i) => i === index ? { ...line, [key]: value } : line))
  }
  return <Page title={receivingCopy.form.title} description={receivingCopy.form.description}>
    <Panel>
      <form className="receiving-form" onSubmit={(event) => {
        event.preventDefault(); setError('')
        try {
          const supplier = data.suppliers.find((item) => item.id === supplierId)
          if (!supplier) throw new Error(receivingCopy.form.supplierMissing)
          const doc = api.saveReceivingDraft(session, scope, { supplierId, supplierName: supplier.name, deliveryNote: deliveryNote.trim(), receivedAt, lines: lines.map((line) => {
            const product = products.get(line.productId)
            if (!product) throw new Error(receivingCopy.form.productMissing)
            return { productId: product.id, sku: product.sku, productName: product.name, unit: product.unit, deliveredQty: line.deliveredQty, inspectedQty: line.inspectedQty, acceptedQty: line.acceptedQty, rejectedQty: line.rejectedQty, unitCost: data.canViewCosts ? line.unitCost : undefined }
          }) })
          navigate(workspace(scope.storeId, `receipts/${doc.id}`))
        } catch (reason) { setError(reason instanceof Error ? reason.message : 'Draf belum dapat disimpan.') }
      }}>
        <div className="receiving-fields">
          <label>{receivingCopy.form.supplier}<select aria-label={receivingCopy.form.supplier} className="feature-input" value={supplierId} onChange={(event) => setSupplierId(event.currentTarget.value)}>{data.suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}</select></label>
          <label>{receivingCopy.form.deliveryNote}<input className="feature-input" value={deliveryNote} onChange={(event) => setDeliveryNote(event.currentTarget.value)} required /></label>
          <label>{receivingCopy.form.date}<input className="feature-input" type="date" value={receivedAt} onChange={(event) => setReceivedAt(event.currentTarget.value)} required /></label>
        </div>
        <h2>{receivingCopy.form.lines}</h2>
        <Button type="button" onClick={() => setLines((old) => {
          const next = data.products.find((product) => !old.some((line) => line.productId === product.id))
          return next ? [...old, { productId: next.id, deliveredQty: 0, inspectedQty: 0, acceptedQty: 0, rejectedQty: 0, unitCost: next.privateHpp ?? 0 }] : old
        })} disabled={lines.length >= data.products.length}>{receivingCopy.form.addLine}</Button>
        <div className="receiving-line-list">
          {lines.map((line, index) => {
            const product = products.get(line.productId)
            return <section className="receiving-line" key={index}>
              <label className="receiving-product">{receivingCopy.form.product}<select className="feature-input" value={line.productId} onChange={(event) => setLines((old) => old.map((item, i) => i === index ? { ...item, productId: event.currentTarget.value, unitCost: products.get(event.currentTarget.value)?.privateHpp ?? 0 } : item))}>{data.products.map((item) => <option key={item.id} value={item.id}>{item.sku} · {item.name}</option>)}</select></label>
              <label>{receivingCopy.form.delivery}<input className="feature-input" type="number" min="0" step="1" value={line.deliveredQty} onChange={(e) => update(index, 'deliveredQty', Number(e.currentTarget.value))} /></label>
              <label>{receivingCopy.form.inspected}<input className="feature-input" type="number" min="0" step="1" value={line.inspectedQty} onChange={(e) => update(index, 'inspectedQty', Number(e.currentTarget.value))} /></label>
              <label>{receivingCopy.form.accepted}<input className="feature-input" type="number" min="0" step="1" value={line.acceptedQty} onChange={(e) => update(index, 'acceptedQty', Number(e.currentTarget.value))} /></label>
              <label>{receivingCopy.form.rejected}<input className="feature-input" type="number" min="0" step="1" value={line.rejectedQty} onChange={(e) => update(index, 'rejectedQty', Number(e.currentTarget.value))} /></label>
              {data.canViewCosts && <label>{receivingCopy.form.cost}<input className="feature-input" type="number" min="0" step="1" value={line.unitCost} onChange={(e) => update(index, 'unitCost', Number(e.currentTarget.value))} /></label>}
              {product && <small>{receivingCopy.form.currentBalance} {product.physical} {product.unit}</small>}
              {(line.inspectedQty !== line.acceptedQty + line.rejectedQty || line.deliveredQty !== line.inspectedQty) && <Notice tone="error">{receivingCopy.form.mismatch}</Notice>}
              {lines.length > 1 && <Button type="button" onClick={() => setLines((old) => old.filter((_, row) => row !== index))}>{receivingCopy.form.removeLine}</Button>}
            </section>
          })}
        </div>
        <div className="receiving-form-actions">
          <Button type="submit" primary disabled={invalid}>{receivingCopy.form.saveAction}</Button>
          <button ref={leaveTrigger} type="button" className="feature-button" onClick={cancelDraft}>{receivingCopy.form.cancel}</button>
        </div>
        {invalid && <p className="receiving-hint">{receivingCopy.form.hint}</p>}
        {error && <Notice tone="error">{error}</Notice>}
      </form>
    </Panel>
    <dialog ref={leaveDialog} className="rp-dialog" aria-labelledby="receiving-unsaved-title" onCancel={(event) => { event.preventDefault(); setConfirmLeave(false); leaveTrigger.current?.focus() }} onClose={() => { setConfirmLeave(false); leaveTrigger.current?.focus() }}>
      <div className="rp-dialog-content"><h2 id="receiving-unsaved-title">{receivingCopy.form.unsavedTitle}</h2><p>{receivingCopy.form.unsavedBody}</p><div className="feature-actions"><Button onClick={() => { setConfirmLeave(false); leaveTrigger.current?.focus() }}>{receivingCopy.form.keepEditing}</Button><Button primary onClick={() => navigate(workspace(scope.storeId, 'receipts'))}>{receivingCopy.form.discard}</Button></div></div>
    </dialog>
  </Page>
}

export function ReceivingDetail({ document, data, api, session, scope, onMutate }: Readonly<{ document: ReceivingDocumentView; data: ReceivingViewData; api: ReceivingViewApi; session: Session; scope: StoreScope; onMutate: () => void }>) {
  const [busy, setBusy] = useState(false)
  const [uncertain, setUncertain] = useState(false)
  const [feedback, setFeedback] = useState('')
  const isPosted = document.status === 'Tercatat'
  const acceptedTotal = document.lines.reduce((sum, line) => sum + line.acceptedQty * (line.unitCost ?? 0), 0)
  async function post() {
    setBusy(true); setFeedback('')
    try {
      api.postReceiving(session, scope, document.id, { idempotencyKey: document.idempotencyKey ?? `receive:${scope.storeId}:${document.id}` })
      setUncertain(false); setFeedback(receivingCopy.detail.recorded); onMutate()
    } catch {
      setUncertain(true); setFeedback(receivingCopy.detail.uncertain)
    } finally { setBusy(false) }
  }
  function check() {
    const key = document.idempotencyKey ?? `receive:${scope.storeId}:${document.id}`
    try {
      const latest = api.checkReceiving(session, scope, key)
      setUncertain(false)
      setFeedback(latest?.status === 'Tercatat' ? receivingCopy.detail.recorded : receivingCopy.detail.draft)
      onMutate()
    } catch { setFeedback(receivingCopy.detail.uncertain) }
  }
  return <Page title={receivingCopy.detail.title(document.id)} description={`${document.supplierName} · Surat jalan ${document.deliveryNote} · ${document.receivedAt}`}
    actions={<LinkButton to={workspace(scope.storeId, 'receipts')}>{commonCopy.actions.backToList}</LinkButton>}>
    {!isPosted && <Notice tone="info">{receivingCopy.detail.draft}</Notice>}
    {isPosted && <Notice tone="info">{receivingCopy.detail.recorded}</Notice>}
    {uncertain && <Notice tone="warning">{feedback}</Notice>}
    {feedback && !uncertain && <p role="status" className="receiving-feedback">{feedback}</p>}
    <Panel title={receivingCopy.detail.linesTitle}>
      <Table columns={isPosted ? receivingCopy.detail.postedStockColumns : receivingCopy.detail.draftStockColumns} rows={document.lines.map((line) => {
        const product = data.products.find(({ id }) => id === line.productId)
        const sku = <span key="sku" className="rp-mono">{line.sku}</span>
        if (isPosted) {
          const physicalAfter = product?.physical ?? '—'
          const reserved = product?.reserved ?? '—'
          const sellableAfter = product?.sellable ?? '—'
          const damaged = product?.damaged ?? '—'
          return { id: line.productId, cells: [sku, line.productName,
            receivingCopy.detail.bucketChange(typeof physicalAfter === 'number' ? physicalAfter - line.acceptedQty : physicalAfter, physicalAfter, line.unit),
            receivingCopy.detail.bucketChange(reserved, reserved, line.unit),
            receivingCopy.detail.bucketChange(typeof sellableAfter === 'number' ? sellableAfter - line.acceptedQty : sellableAfter, sellableAfter, line.unit),
            receivingCopy.detail.bucketChange(damaged, damaged, line.unit)] }
        }
        return { id: line.productId, cells: [sku, line.productName, `${line.inspectedQty} ${line.unit}`, `${line.acceptedQty} ${line.unit}`, `${line.rejectedQty} ${line.unit}`, `${product?.physical ?? 0} ${line.unit}`] }
      })} />
    </Panel>
    <div className="receiving-detail-grid">
      <Panel title={receivingCopy.detail.summaryTitle}>
        <dl className="receiving-summary"><div><dt>{receivingCopy.detail.status}</dt><dd><Badge tone={isPosted ? 'success' : 'warning'}>{document.status}</Badge></dd></div><div><dt>{receivingCopy.detail.acceptedItems}</dt><dd>{document.lines.reduce((sum, line) => sum + line.acceptedQty, 0)} {receivingCopy.detail.unit}</dd></div><div><dt>{receivingCopy.detail.rejectedItems}</dt><dd>{document.lines.reduce((sum, line) => sum + line.rejectedQty, 0)} {receivingCopy.detail.unit} {receivingCopy.detail.rejectedNote}</dd></div>
          {data.canViewCosts ? <div><dt>{receivingCopy.detail.total}</dt><dd>{money(acceptedTotal)}</dd></div> : <div><dt>{receivingCopy.form.cost}</dt><dd>{receivingCopy.detail.hiddenCost}</dd></div>}
        </dl>
      </Panel>
      <Panel title={receivingCopy.detail.movementsTitle}>
        <div className="receiving-movements">{document.lines.map((line) => {
          const product = data.products.find(({ id }) => id === line.productId)
          return <div key={line.productId}><strong>{line.productName}</strong><span>{receivingCopy.detail.physicalChange(line.acceptedQty, line.unit)}</span><span>{isPosted ? receivingCopy.detail.currentPhysical(product?.physical ?? '—', line.unit) : receivingCopy.detail.noDraftChange}</span></div>
        })}</div>
      </Panel>
    </div>
    {!isPosted && <div className="receiving-post-actions">
      {data.canPostReceiving ? <Button primary disabled={busy} onClick={() => void post()}>{busy ? 'Mencatat…' : receivingCopy.detail.post}</Button>
        : <Button primary disabled title={receivingCopy.detail.disabledPost}>{receivingCopy.detail.post}</Button>}
      <p>{receivingCopy.detail.disabledPost}</p>
    </div>}
    {uncertain && <Button onClick={check}>{receivingCopy.detail.check}</Button>}
  </Page>
}
