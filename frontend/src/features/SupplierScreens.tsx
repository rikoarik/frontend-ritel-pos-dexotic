import { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { Supplier, WorkspaceScreenProps } from '../application/contracts'
import { suppliersCopy } from '../copy/suppliers'
import { commonCopy } from '../copy/common'
import { receivingCopy } from '../copy/receiving'
import { supplierReturnsCopy } from '../copy/supplierReturns'
import { isValidEmail, isValidPhone } from '../design'
import { SupplierDirectory } from './suppliers/SupplierDirectory'
import { SupplierProfile } from './suppliers/SupplierProfile'
import { ReceivingDetail, ReceivingDraft, ReceivingList } from './receiving/ReceivingViews'
import { SupplierReturnRequest, SupplierReturnsHistory } from './supplierReturns/SupplierReturns'
import { Button, FormField, LinkButton, Notice, Page, Panel, workspace } from './ui'
import './suppliers.css'
import './receiving/receiving.css'

export function SupplierScreens(props: WorkspaceScreenProps) {
  const { api, session, scope, section } = props
  const navigate = useNavigate()
  const [, setVersion] = useState(0)
  const refresh = () => setVersion((n) => n + 1)
  const snapshot = api.suppliers(session, scope)
  const supplierData = {
    suppliers: snapshot.suppliers.map((supplier) => ({
      ...supplier, code: supplier.code, contactName: supplier.contactName, productSummary: supplier.productSummary, acceptedReceipts: snapshot.documents.filter((doc) => doc.supplierId === supplier.id && doc.status === 'Tercatat').length,
      rejectedReceipts: snapshot.rejections.filter((row) => row.supplierName === supplier.name).reduce((sum, row) => sum + row.qty, 0),
      lastReceipt: supplier.lastReceipt ?? snapshot.documents.find((doc) => doc.supplierId === supplier.id)?.deliveryNote,
      prices: supplier.catalog?.map((price) => ({ ...price, unitCost: snapshot.canViewCosts ? price.unitCost : undefined })) ?? snapshot.documents.flatMap((doc) => doc.supplierId === supplier.id && doc.status === 'Tercatat' ? doc.lines.map((line) => ({ productId: line.productId, productName: line.productName, sku: line.sku, unit: line.unit, unitCost: snapshot.canViewCosts ? line.unitCost : undefined })) : []),
    })),
    draftCount: snapshot.documents.filter((doc) => doc.status === 'Draf').length,
    receiptCount: snapshot.documents.filter((doc) => doc.status === 'Tercatat').length,
    canManageMaster: snapshot.canManageSuppliers,
    canViewCost: snapshot.canViewCosts,
  }

  if (section === 'suppliers') return <WithSupplierNav storeId={scope.storeId} section={section}><SupplierDirectory data={supplierData} storeId={scope.storeId} role={session.role} /></WithSupplierNav>
  if (section === 'suppliers/new' || /^suppliers\/[^/]+\/edit$/.test(section)) {
    if (!snapshot.canManageSuppliers) return <WithSupplierNav storeId={scope.storeId} section={section}><Page title={suppliersCopy.detail.title}><Notice>{suppliersCopy.detail.readOnly}</Notice><LinkButton to={workspace(scope.storeId, 'suppliers')}>{suppliersCopy.form.back}</LinkButton></Page></WithSupplierNav>
    const id = section === 'suppliers/new' ? undefined : section.split('/')[1]
    const current = snapshot.suppliers.find((item) => item.id === id)
    return <WithSupplierNav storeId={scope.storeId} section={section}><SupplierForm supplier={current} storeId={scope.storeId} onSave={(values) => { const saved = api.saveSupplier(session, scope, { ...values, id }); navigate(workspace(scope.storeId, `suppliers/${saved.id}`)) }} /></WithSupplierNav>
  }
  if (section.startsWith('suppliers/')) return <WithSupplierNav storeId={scope.storeId} section={section}><SupplierProfile data={supplierData} supplierId={section.slice('suppliers/'.length)} storeId={scope.storeId} onDeactivate={(id) => { api.deactivateSupplier(session, scope, id); refresh() }} /></WithSupplierNav>
  if (section === 'receipts') return <WithSupplierNav storeId={scope.storeId} section={section}><ReceivingList data={snapshot} storeId={scope.storeId} /></WithSupplierNav>
  if (section === 'receipts/new') return <WithSupplierNav storeId={scope.storeId} section={section}><ReceivingDraft data={snapshot} api={api} session={session} scope={scope} /></WithSupplierNav>
  if (section.startsWith('receipts/')) {
    const document = snapshot.documents.find((doc) => doc.id === section.slice('receipts/'.length))
    if (!document) return <WithSupplierNav storeId={scope.storeId} section={section}><Page title={suppliersCopy.form.notFound}><LinkButton to={workspace(scope.storeId, 'receipts')}>{suppliersCopy.form.back}</LinkButton></Page></WithSupplierNav>
    return <WithSupplierNav storeId={scope.storeId} section={section}><ReceivingDetail document={document} data={snapshot} api={api} session={session} scope={scope} onMutate={refresh} /></WithSupplierNav>
  }
  if (section === 'supplier-returns/new') return <WithSupplierNav storeId={scope.storeId} section={section}><SupplierReturnRequest storeId={scope.storeId} /></WithSupplierNav>
  if (section === 'supplier-returns') return <WithSupplierNav storeId={scope.storeId} section={section}><SupplierReturnsHistory storeId={scope.storeId} /></WithSupplierNav>
  return <WithSupplierNav storeId={scope.storeId} section={section}><Page title={receivingCopy.list.title}><LinkButton to={workspace(scope.storeId, 'suppliers')}>{suppliersCopy.overview.title}</LinkButton></Page></WithSupplierNav>
}

function WithSupplierNav({ children, storeId, section }: { children: ReactNode; storeId: string; section: string }) {
  const entries = [
    { path: 'suppliers', label: suppliersCopy.overview.title },
    { path: 'receipts', label: receivingCopy.list.title },
    { path: 'supplier-returns', label: supplierReturnsCopy.navLabel },
  ]
  return <div className="feature-stack"><nav className="supplier-tabs" aria-label={suppliersCopy.detail.navigationAria}>{entries.map((entry) => <NavLink key={entry.path} to={workspace(storeId, entry.path)} aria-current={section.startsWith(entry.path) ? 'page' : undefined}>{entry.label}</NavLink>)}</nav>{children}</div>
}

function SupplierForm({ supplier, storeId, onSave }: { supplier?: Supplier; storeId: string; onSave: (values: Omit<Supplier, 'id'>) => void }) {
  const navigate = useNavigate()
  const [name, setName] = useState(supplier?.name ?? '')
  const [contactName, setContactName] = useState(supplier?.contactName ?? '')
  const [phone, setPhone] = useState(supplier?.phone === '—' ? '' : supplier?.phone ?? '')
  const [email, setEmail] = useState(supplier?.email === '—' ? '' : supplier?.email ?? '')
  const [address, setAddress] = useState(supplier?.address === '—' ? '' : supplier?.address ?? '')
  const [touched, setTouched] = useState<{ name?: boolean; phone?: boolean; email?: boolean }>({})
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [confirmLeave, setConfirmLeave] = useState(false)
  const leaveDialog = useRef<HTMLDialogElement>(null)
  const leaveTrigger = useRef<HTMLButtonElement>(null)
  const nameError = (touched.name || submitted) && !name.trim() ? commonCopy.validation.required(suppliersCopy.form.name) : undefined
  const phoneError = (touched.phone || submitted)
    ? (!phone.trim() ? commonCopy.validation.required(suppliersCopy.form.phone) : !isValidPhone(phone) ? commonCopy.validation.invalidPhone : undefined)
    : undefined
  const emailError = (touched.email || submitted) && email.trim() && !isValidEmail(email) ? commonCopy.validation.invalidEmail : undefined
  const dirty = name !== (supplier?.name ?? '') || contactName !== (supplier?.contactName ?? '') || phone !== (supplier?.phone === '—' ? '' : supplier?.phone ?? '') || email !== (supplier?.email === '—' ? '' : supplier?.email ?? '') || address !== (supplier?.address === '—' ? '' : supplier?.address ?? '')
  useEffect(() => {
    if (confirmLeave) leaveDialog.current?.showModal()
    else if (leaveDialog.current?.open) leaveDialog.current.close()
  }, [confirmLeave])
  function cancelEdit() {
    if (dirty) setConfirmLeave(true)
    else navigate(workspace(storeId, 'suppliers'))
  }
  return <Page title={supplier ? suppliersCopy.form.editTitle : suppliersCopy.form.createTitle} description={suppliersCopy.form.description}>
    <Panel><form className="supplier-form" noValidate onSubmit={(event) => {
      event.preventDefault()
      setSubmitted(true)
      setError('')
      if (!name.trim() || !phone.trim() || !isValidPhone(phone) || (email.trim() && !isValidEmail(email))) {
        event.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
        return
      }
      try { onSave({ code: supplier?.code ?? '', name, contactName, phone, email, address, notes: '', status: supplier?.status ?? 'Aktif' }) } catch (reason) { setError(reason instanceof Error ? reason.message : 'Perubahan belum tersimpan.') }
    }}>
      <FormField label={suppliersCopy.form.name} error={nameError}>
        {(fieldProps) => <input {...fieldProps} className="feature-input" required value={name} onBlur={() => setTouched((c) => ({ ...c, name: true }))} onChange={(e) => setName(e.currentTarget.value)} />}
      </FormField>
      <label>{suppliersCopy.form.contactName}<input className="feature-input" value={contactName} onChange={(e) => setContactName(e.currentTarget.value)} /></label>
      <FormField label={suppliersCopy.form.phone} error={phoneError}>
        {(fieldProps) => <input {...fieldProps} className="feature-input" required value={phone} onBlur={() => setTouched((c) => ({ ...c, phone: true }))} onChange={(e) => setPhone(e.currentTarget.value)} />}
      </FormField>
      <FormField label={suppliersCopy.form.email} error={emailError}>
        {(fieldProps) => <input {...fieldProps} className="feature-input" type="email" value={email} onBlur={() => setTouched((c) => ({ ...c, email: true }))} onChange={(e) => setEmail(e.currentTarget.value)} />}
      </FormField>
      <label>{suppliersCopy.form.address}<textarea className="feature-input" value={address} onChange={(e) => setAddress(e.currentTarget.value)} /></label>
      <div className="feature-actions"><Button type="submit" primary disabled={!name.trim() || !phone.trim()}>{suppliersCopy.form.save}</Button><button ref={leaveTrigger} className="feature-button" type="button" onClick={cancelEdit}>{suppliersCopy.form.cancel}</button></div>
      {error && <Notice tone="error">{error}</Notice>}
    </form></Panel>
    <dialog ref={leaveDialog} className="rp-dialog" aria-labelledby="supplier-unsaved-title" onCancel={(event) => { event.preventDefault(); setConfirmLeave(false); leaveTrigger.current?.focus() }} onClose={() => { setConfirmLeave(false); leaveTrigger.current?.focus() }}>
      <div className="rp-dialog-content"><h2 id="supplier-unsaved-title">{suppliersCopy.form.unsavedTitle}</h2><p>{suppliersCopy.form.unsavedBody}</p><div className="feature-actions"><Button onClick={() => { setConfirmLeave(false); leaveTrigger.current?.focus() }}>{suppliersCopy.form.keepEditing}</Button><Button primary onClick={() => navigate(workspace(storeId, 'suppliers'))}>{suppliersCopy.form.discard}</Button></div></div>
    </dialog>
  </Page>
}
