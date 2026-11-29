import { type AdminData, type Session } from '../../application/contracts'
import { adminCopy, commonCopy } from '../../copy'
import { Badge, Button, Page, Panel } from '../ui'
import { PublicationBadge } from './settingsLayout'

export function Account({ data, session }: Readonly<{ data: AdminData; session: Session }>) {
  const initials = session.name.split(/\s+/).slice(0, 2).map(name => name[0]).join('')
  return <Page title={adminCopy.account.title} description={adminCopy.account.description}>
    <div className="feature-split">
      <div className="feature-stack">
        <Panel actions={<Button disabled>{adminCopy.account.saveProfileAction}</Button>}>
          <div className="feature-identity"><span className="feature-avatar" aria-hidden="true">{initials}</span><div><strong>{session.name}</strong><p className="feature-muted">{session.roleLabel} · {data.organization.name}</p></div></div>
          <div className="feature-form admin-account-fields">
            <label>{adminCopy.account.fullNameLabel}<input className="feature-input" readOnly value={session.name} /></label>
            <label>{adminCopy.account.phoneLabel}<input className="feature-input" type="tel" readOnly value={session.phone ?? commonCopy.dash} /></label>
            <label>{adminCopy.account.loginEmailLabel}<input className="feature-input" readOnly type="email" value={session.email} /></label>
          </div>
        </Panel>
        <Panel title={adminCopy.account.securityPanelTitle}>
          <div className="feature-form admin-password-fields">
            <label>{adminCopy.account.currentPasswordLabel}<input className="feature-input" disabled type="password" autoComplete="current-password" placeholder={adminCopy.account.currentPasswordPlaceholder} /></label>
            <label>{adminCopy.account.newPasswordLabel}<input className="feature-input" disabled type="password" autoComplete="new-password" placeholder={adminCopy.account.newPasswordPlaceholder} /></label>
            <label>{adminCopy.account.confirmPasswordLabel}<input className="feature-input" disabled type="password" autoComplete="new-password" placeholder={adminCopy.account.confirmPasswordPlaceholder} /></label>
          </div>
          <div className="admin-dialog-actions"><Button primary disabled>{adminCopy.account.updatePasswordAction}</Button></div>
        </Panel>
      </div>
      <div className="feature-stack">
        <Panel title={adminCopy.account.authorizedStoresTitle}>
          {data.organization.stores.map(store => <div className="feature-record" key={store.id}>{store.name}<PublicationBadge store={store} /></div>)}
          <p className="feature-muted">{adminCopy.account.ownGrantsNote}</p>
        </Panel>
        <Panel title={adminCopy.account.activeSessionsTitle}>
          <div className="feature-record admin-session-row">
            <div>
              <strong>{adminCopy.account.thisSessionLabel}</strong>
              <small>{adminCopy.account.deviceDetailLabel}</small>
            </div>
            <Badge tone="success">{commonCopy.statuses.active}</Badge>
          </div>
          <div className="admin-dialog-actions">
            <Button disabled>{adminCopy.account.revokeOtherSessionsAction}</Button>
          </div>
        </Panel>
      </div>
    </div>
  </Page>
}

