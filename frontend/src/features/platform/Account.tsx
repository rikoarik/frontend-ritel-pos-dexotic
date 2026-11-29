import { useState } from 'react'
import { type Session } from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformCoreCopy } from '../../copy/platformCore'
import { Notice, Page, Panel } from '../ui'
import { Breadcrumb, platform } from './navigation'
import { BlockedButton, Status } from './presentation'
import { PlatformIcon } from './shell/PlatformIcon'

export function Account({ session }: { session: Session }) {
  const [tab, setTab] = useState<string>(platformCopy.account.tabs[0])

  return (
    <Page title={platformCopy.account.title} description={platformCopy.account.description}>
      <Breadcrumb to={platform} back={commonCopy.shell.platformBrand} current={platformCopy.account.title} />
      <div className="pl-settings-grid">
        <div className="pl-vertical-tabs" role="group" aria-label={platformCopy.account.tabsAria}>
          {platformCopy.account.tabs.map((item, index) => (
            <button
              key={item}
              type="button"
              className="pl-vertical-tab"
              aria-pressed={tab === item}
              onClick={() => setTab(item)}
            >
              <PlatformIcon
                name={index === 0 ? 'users' : index === 1 ? 'shield-check' : 'settings'}
                size={16}
              />
              <span>{item}</span>
            </button>
          ))}
        </div>

        {tab === platformCopy.account.tabs[0] && (
          <Panel title={platformCopy.account.profilePanelTitle}>
            <div className="feature-stack">
              <div className="pl-form-grid-2">
                <label className="rp-field">
                  {platformCopy.account.fullNameLabel}
                  <input value={session.name} readOnly />
                </label>
                <label className="rp-field">
                  {platformCopy.account.emailLabel}
                  <input value={session.email} readOnly />
                  <small className="rp-muted">{platformCoreCopy.account.emailHint}</small>
                </label>
              </div>
              <label className="rp-field">
                {platformCopy.account.authorizationLabel}
                <input value={session.roleLabel} readOnly />
              </label>

              <div className="pl-subpanel pl-subpanel--row">
                <div className="pl-list-row-main">
                  <strong>{platformCoreCopy.account.mfaTitle}</strong>
                  <small className="rp-muted">{platformCoreCopy.account.mfaDetail}</small>
                </div>
                <Status value={platformCoreCopy.account.mfaBadge} />
              </div>

              <div className="pl-subpanel pl-subpanel--row">
                <div className="pl-list-row-main">
                  <strong>{platformCoreCopy.account.passwordSessionTitle}</strong>
                  <small className="rp-muted">{platformCoreCopy.account.passwordSessionDetail}</small>
                </div>
                <BlockedButton>{platformCopy.account.changePassword}</BlockedButton>
              </div>

              <div className="pl-dialog-actions">
                <BlockedButton primary>{commonCopy.actions.saveChanges}</BlockedButton>
              </div>
            </div>
          </Panel>
        )}

        {tab === platformCopy.account.tabs[1] && (
          <Panel title={platformCopy.account.securityPanelTitle}>
            <div className="feature-stack">
              <div className="pl-subpanel pl-subpanel--row">
                <div className="pl-list-row-main">
                  <strong>{platformCoreCopy.account.mfaTitle}</strong>
                  <small className="rp-muted">{platformCoreCopy.account.mfaDetail}</small>
                </div>
                <Status value={platformCoreCopy.account.mfaBadge} />
              </div>
              <Notice tone="info">{platformCoreCopy.account.securitySummaryNote}</Notice>
              <div>
                <BlockedButton>{platformCopy.account.changePassword}</BlockedButton>
              </div>
            </div>
          </Panel>
        )}

        {tab === platformCopy.account.tabs[2] && (
          <Panel title={platformCopy.account.sessionsPanelTitle}>
            <div className="feature-stack">
              <div className="pl-subpanel pl-subpanel--row">
                <div className="pl-list-row-main">
                  <strong>{platformCoreCopy.account.activeSessionLabel}</strong>
                  <small className="rp-muted">
                    {session.email} · {platformCopy.account.sessionNotice}
                  </small>
                </div>
                <Status value={platformCoreCopy.account.activeSessionBadge} />
              </div>
            </div>
          </Panel>
        )}
      </div>
    </Page>
  )
}
