import { useState } from 'react'
import { type PlatformData } from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformServicesCopy } from '../../copy/platformServices'
import { Notice, Page, Panel, Select, Table } from '../ui'
import { BlockedButton, Status } from './presentation'
import './platform-services.css'

export function Announcements({ data }: { data: PlatformData }) {
  const [statusFilter, setStatusFilter] = useState<string>(platformCopy.announcements.statusTabs[0])
  const [draftTitle, setDraftTitle] = useState('')
  const [draftAudience, setDraftAudience] = useState<string>(platformCopy.announcements.audienceOptions[0])
  const [draftBody, setDraftBody] = useState('')

  const items = data.announcements.filter(
    (announcement) => statusFilter === commonCopy.statuses.all || announcement.status === statusFilter,
  )

  return (
    <Page
      title={platformCopy.announcements.title}
      description={platformCopy.announcements.description}
      actions={<BlockedButton primary>{platformServicesCopy.announcements.createNewAction}</BlockedButton>}
    >
      <div className="pls-chip-row" role="group" aria-label={platformCopy.announcements.statusTabsAria}>
        {platformCopy.announcements.statusTabs.map((item) => (
          <button
            key={item}
            type="button"
            className="pls-chip"
            aria-pressed={statusFilter === item}
            onClick={() => setStatusFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="pl-split-wide">
        <Panel title={platformCopy.announcements.listPanelTitle}>
          <Table
            columns={platformServicesCopy.announcements.columns}
            rows={items.map((item) => ({
              id: item.id,
              cells: [
                <div>
                  <strong>{item.title}</strong>
                  <div className="rp-muted">{item.body}</div>
                  <small className="rp-mono">{item.publishedAt}</small>
                </div>,
                item.audience,
                <Status value={item.status} />,
                <BlockedButton>
                  {item.status === platformCopy.statuses.published
                    ? platformServicesCopy.announcements.archiveAction
                    : platformServicesCopy.announcements.editAction}
                </BlockedButton>,
              ],
            }))}
            empty={platformCopy.announcements.empty}
          />
        </Panel>

        <Panel title={platformCopy.announcements.composerPanelTitle}>
          <form className="feature-form" onSubmit={(event) => event.preventDefault()}>
            <label>
              {platformCopy.announcements.titleInputLabel}
              <input
                className="feature-input"
                placeholder={platformCopy.announcements.titlePlaceholder}
                value={draftTitle}
                onChange={(event) => setDraftTitle(event.currentTarget.value)}
              />
            </label>
            <label>
              {platformCopy.announcements.audienceInputLabel}
              <Select
                className="feature-input"
                aria-label={platformCopy.announcements.audienceInputLabel}
                value={draftAudience}
                onChange={setDraftAudience}
                options={platformCopy.announcements.audienceOptions.map((option) => ({
                  value: option,
                  label: option,
                }))}
              />
            </label>
            <label>
              {platformServicesCopy.announcements.scheduleInputLabel}
              <input
                className="feature-input"
                value={platformServicesCopy.announcements.scheduleValue}
                readOnly
              />
            </label>
            <label>
              {platformCopy.announcements.bodyInputLabel}
              <textarea
                className="feature-input"
                placeholder={platformCopy.announcements.bodyPlaceholder}
                value={draftBody}
                onChange={(event) => setDraftBody(event.currentTarget.value)}
              />
            </label>
            <h3>{platformCopy.announcements.previewHeading}</h3>
            <Notice>
              <strong>{draftTitle.trim() || platformCopy.announcements.previewFallbackTitle}</strong>
              <p>{draftBody.trim() || platformCopy.announcements.previewFallbackBody}</p>
              <small>{draftAudience}</small>
            </Notice>
            <p className="rp-muted">{platformCopy.announcements.publishNotice}</p>
            <div className="feature-toolbar">
              <BlockedButton>{platformServicesCopy.announcements.saveDraftAction}</BlockedButton>
              <BlockedButton primary>{platformCopy.announcements.publishAction}</BlockedButton>
            </div>
          </form>
        </Panel>
      </div>
    </Page>
  )
}
