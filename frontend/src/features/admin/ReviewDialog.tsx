import { X } from 'lucide-react'
import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { type Store as StoreRecord } from '../../application/contracts'
import { adminCopy, commonCopy } from '../../copy'
import { Badge, Button, Select } from '../ui'
import { icons, PublicationBadge } from './settingsLayout'

export function ReviewDialog({ title, onClose, children, drawer = false }: Readonly<{
  title: string; onClose: () => void; children: ReactNode; drawer?: boolean
}>) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    if (!element) return
    const invoker = document.activeElement
    element.showModal()
    return () => {
      element.close()
      if (invoker instanceof HTMLElement && invoker.isConnected) invoker.focus()
    }
  }, [])

  return <dialog
    ref={dialog}
    className={`feature-dialog admin-dialog ${drawer ? 'admin-drawer' : ''}`}
    aria-labelledby="admin-dialog-title"
    onCancel={event => { event.preventDefault(); onClose() }}
    onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); onClose() } }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}
  >
    <div className="feature-heading">
      <h2 id="admin-dialog-title">{title}</h2>
      <button type="button" className="admin-icon" aria-label={commonCopy.actions.close} onClick={onClose}><X {...icons} /></button>
    </div>
    {children}
  </dialog>
}

export function InviteStaff({ stores, onClose }: Readonly<{ stores: readonly StoreRecord[]; onClose: () => void }>) {
  const roleSelectId = useId()
  const [selectedRole, setSelectedRole] = useState<string>(adminCopy.defaultInviteRole)
  const roleIndex = Math.max(0, adminCopy.roles.indexOf(selectedRole as (typeof adminCopy.roles)[number]))
  return <ReviewDialog title={adminCopy.inviteDialog.title} onClose={onClose}>
    <div className="feature-form admin-invite-form">
      <p className="feature-muted">{adminCopy.inviteDialog.subtitle}</p>
      <label>{adminCopy.inviteDialog.fullNameLabel}<input className="feature-input" autoComplete="name" /></label>
      <label>{adminCopy.inviteDialog.emailLabel}<input className="feature-input" autoComplete="email" type="email" /></label>
      <div className="rp-field">
        <label htmlFor={roleSelectId}>{adminCopy.inviteDialog.roleLabel}</label>
        <Select
          id={roleSelectId}
          className="feature-input"
          aria-label={adminCopy.inviteDialog.roleLabel}
          value={selectedRole}
          onChange={setSelectedRole}
          options={adminCopy.roles.map(role => ({ value: role, label: role }))}
        />
      </div>
      <details className="admin-role-preview" aria-live="polite">
        <summary>{adminCopy.inviteDialog.permissionPreviewTitle(selectedRole)}</summary>
        <ul>
          {adminCopy.permissionMatrix.rows.map(([area, ...grants]) => {
            const grant = grants[roleIndex] ?? adminCopy.permissionMatrix.noGrantValue
            return <li key={area}>
              <span>{area}</span>
              <Badge tone={grant === adminCopy.permissionMatrix.noGrantValue ? 'neutral' : 'info'}>{grant}</Badge>
            </li>
          })}
        </ul>
      </details>
      <fieldset className="admin-checklist">
        <legend>{adminCopy.inviteDialog.allowedStoresLegend}</legend>
        {stores.map(store => <label key={store.id}><input type="checkbox" />{store.name} <PublicationBadge store={store} /></label>)}
      </fieldset>
      <p className="feature-muted">{adminCopy.inviteDialog.unavailableNote}</p>
      <div className="admin-dialog-actions"><Button onClick={onClose}>{commonCopy.actions.cancel}</Button><Button primary disabled>{adminCopy.inviteDialog.sendAction}</Button></div>
    </div>
  </ReviewDialog>
}

