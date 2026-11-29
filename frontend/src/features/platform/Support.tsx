import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  type CandidateApi,
  type PlatformData,
  type PlatformSupportTicket,
  type Session,
} from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformServicesCopy } from '../../copy/platformServices'
import { Button, Select } from '../../design'
import { Badge, Notice, Page, Panel, Table } from '../ui'
import { platform } from './navigation'
import { BlockedButton, Status } from './presentation'
import './platform-services.css'

function deriveTicketCategory(subject: string) {
  const lower = subject.toLocaleLowerCase('id')
  if (lower.includes('ai') || lower.includes('token') || lower.includes('kuota')) {
    return { label: platformServicesCopy.support.categoryQuota, tone: 'warning' as const }
  }
  if (lower.includes('aktivasi') || lower.includes('akses') || lower.includes('undangan')) {
    return { label: platformServicesCopy.support.categoryAccess, tone: 'info' as const }
  }
  return { label: platformServicesCopy.support.categoryGeneral, tone: 'neutral' as const }
}

export function Support({ data, session, api }: { data: PlatformData; session: Session; api: CandidateApi }) {
  const [tickets, setTickets] = useState<readonly PlatformSupportTicket[]>(() => data.supportTickets)
  const [statusFilter, setStatusFilter] = useState<string>(platformCopy.support.statusTabs[0])
  const [selectedId, setSelectedId] = useState<string>(data.supportTickets[0]?.id ?? '')
  const [visibility, setVisibility] = useState<'Publik' | 'Internal'>('Publik')
  const [replyBody, setReplyBody] = useState('')
  const [feedback, setFeedback] = useState<{ tone: 'info' | 'error'; message: string } | null>(null)

  const filteredTickets = tickets.filter(
    (ticket) => statusFilter === commonCopy.statuses.all || ticket.status === statusFilter,
  )
  const activeTicket = filteredTickets.find((ticket) => ticket.id === selectedId) ?? filteredTickets[0]
  const activeTicketsCount = tickets.filter((ticket) => ticket.status !== platformCopy.statuses.done).length

  function handleReplySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeTicket) return
    const trimmed = replyBody.trim()
    if (!trimmed) {
      setFeedback({ tone: 'error', message: platformCopy.support.replyValidationError })
      return
    }
    const updated = api.appendSupportTicketReply(session, activeTicket.id, {
      body: trimmed,
      visibility,
    })
    setTickets((prev) => prev.map((ticket) => (ticket.id === updated.id ? updated : ticket)))
    setReplyBody('')
    setFeedback({ tone: 'info', message: platformCopy.support.replySavedNotice })
  }

  return (
    <Page
      title={platformCopy.support.title}
      description={platformCopy.support.description}
      actions={
        <Badge tone="warning">
          <span className="pl-dot-badge">
            <span className="pl-dot" aria-hidden="true" />
            {platformServicesCopy.support.activeTicketsBadge(activeTicketsCount)}
          </span>
        </Badge>
      }
    >
      <div className="pls-chip-row" role="group" aria-label={platformCopy.support.statusTabsAria}>
        {platformCopy.support.statusTabs.map((item) => (
          <button
            key={item}
            type="button"
            className="pls-chip"
            aria-pressed={statusFilter === item}
            onClick={() => {
              setStatusFilter(item)
              setFeedback(null)
            }}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="pl-split-wide">
        <div className="feature-stack">
          <Panel title={platformCopy.support.listPanelTitle}>
            <Table
              columns={platformCopy.support.columns}
              rows={filteredTickets.map((ticket) => {
                const cat = deriveTicketCategory(ticket.subject)
                return {
                  id: ticket.id,
                  cells: [
                    <span className="rp-mono">{ticket.id}</span>,
                    <div>
                      <strong>{ticket.organizationName}</strong>
                      <div className="rp-muted">{ticket.subject}</div>
                      <div className="feature-toolbar">
                        <Badge tone={cat.tone}>{cat.label}</Badge>
                      </div>
                    </div>,
                    <Status value={ticket.status} />,
                    <span className="rp-mono">{ticket.updatedAt}</span>,
                    <Button
                      variant={activeTicket?.id === ticket.id ? 'primary' : 'ghost'}
                      onClick={() => {
                        setSelectedId(ticket.id)
                        setFeedback(null)
                      }}
                    >
                      {commonCopy.actions.open}
                    </Button>,
                  ],
                }
              })}
              empty={platformCopy.support.empty}
            />
          </Panel>

          <Notice>
            <strong>
              {platformServicesCopy.support.showingTickets(filteredTickets.length)} ·{' '}
              {platformServicesCopy.support.waitingHintTitle}
            </strong>
            <p>{platformServicesCopy.support.waitingHintBody}</p>
          </Notice>
        </div>

        <Panel
          title={
            activeTicket
              ? `${platformServicesCopy.support.ticketTitlePrefix(activeTicket.id)} · ${activeTicket.organizationName}`
              : platformCopy.support.listPanelTitle
          }
          description={activeTicket?.subject}
          actions={activeTicket ? <Status value={activeTicket.status} /> : undefined}
        >
          <Notice>
            <div className="feature-stack">
              <div className="pls-split-mobile-actions">
                <strong>{platformCopy.support.readOnlyTitle}</strong>
                <Badge tone="info">{platformServicesCopy.support.readOnlyBadge}</Badge>
              </div>
              <p>{platformCopy.support.readOnlyNotice}</p>
              <div>
                <BlockedButton>{platformServicesCopy.support.requestAccessAction}</BlockedButton>
              </div>
            </div>
          </Notice>

          {!activeTicket ? (
            <p className="feature-empty">{platformCopy.support.threadEmpty}</p>
          ) : (
            <div className="feature-stack">
              {activeTicket.incidentId && (
                <div className="feature-record">
                  <span>{platformCopy.support.relatedIncidentLabel}</span>
                  <Link className="feature-text-link rp-mono" to={`${platform}/health`}>
                    {platformCopy.support.incidentLinkText(activeTicket.incidentId)}
                  </Link>
                </div>
              )}

              <h3>{platformCopy.support.messagesHeading}</h3>
              <div className="feature-stack">
                {activeTicket.messages.map((message) => (
                  <article
                    key={message.id}
                    className={`pls-msg-card ${message.visibility === 'Internal' ? 'pls-msg-card--internal' : ''}`}
                  >
                    <div className="pls-msg-head">
                      <strong>{message.author}</strong>
                      <div className="feature-toolbar">
                        <Badge tone={message.visibility === 'Internal' ? 'warning' : 'info'}>
                          {message.visibility}
                        </Badge>
                        <small className="rp-muted">{message.time}</small>
                      </div>
                    </div>
                    <p>{message.body}</p>
                  </article>
                ))}
              </div>

              <form className="feature-form" onSubmit={handleReplySubmit}>
                <h3>{platformCopy.support.replyFormTitle}</h3>
                {feedback && (
                  <Notice key={feedback.message} tone={feedback.tone}>
                    <span role={feedback.tone === 'error' ? undefined : 'status'}>{feedback.message}</span>
                  </Notice>
                )}
                <label>
                  {platformCopy.support.visibilityLabel}
                  <Select
                    className="feature-input"
                    aria-label={platformCopy.support.visibilityLabel}
                    value={visibility}
                    onChange={(val) => setVisibility(val as 'Publik' | 'Internal')}
                    options={[
                      { value: 'Publik', label: platformCopy.support.visibilityPublicOption },
                      { value: 'Internal', label: platformCopy.support.visibilityInternalOption },
                    ]}
                  />
                </label>
                <label>
                  {platformCopy.support.replyBodyLabel}
                  <textarea
                    className="feature-input"
                    placeholder={platformCopy.support.replyPlaceholder}
                    value={replyBody}
                    onChange={(event) => setReplyBody(event.currentTarget.value)}
                  />
                </label>
                <div>
                  <Button type="submit" variant="primary">
                    {platformCopy.support.submitReplyAction}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </Panel>
      </div>
    </Page>
  )
}
