import './relations.css'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { type Complaint, type Customer, type CustomerOrder, type SupportSession } from '../../application/contracts'
import { commonCopy, crmCopy } from '../../copy'
import { Badge, Button, LinkButton, Notice, Panel, rupiah, Table, Tabs } from '../ui'
import { complaintPath } from './presentation'

const monthNumbers: Readonly<Record<string, number>> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, Mei: 4, Jun: 5,
  Jul: 6, Agu: 7, Sep: 8, Okt: 9, Nov: 10, Des: 11,
}

function activityTime(value?: string) {
  const match = value?.match(/^(\d{1,2}) ([A-Za-z]{3}) (\d{4})(?: · (\d{2}):(\d{2}) WIB)?$/)
  if (!match || monthNumbers[match[2]] === undefined) return 0
  return Date.UTC(Number(match[3]), monthNumbers[match[2]], Number(match[1]), Number(match[4] ?? 0), Number(match[5] ?? 0))
}

export function PurchaseHistoryTab({
  orders,
  complaints,
}: Readonly<{
  orders: readonly CustomerOrder[]
  complaints: readonly Complaint[]
}>) {
  const [orderStatus, setOrderStatus] = useState<string>(commonCopy.statuses.all)
  const filteredOrders = orders.filter(
    (order) => orderStatus === commonCopy.statuses.all || order.status === orderStatus,
  )

  const timelineItems = [
    ...orders.map((order) => ({
      id: order.id,
      time: order.date,
      title: order.id,
      description: `${order.source} · ${order.status}`,
      tone: order.status === crmCopy.statuses.paid ? ('success' as const) : ('warning' as const),
    })),
    ...complaints.map((item) => ({
      id: item.id,
      time: item.timeline.at(-1)?.time,
      title: item.id,
      description: item.title,
      tone: 'info' as const,
    })),
  ].sort((first, second) => activityTime(second.time) - activityTime(first.time))

  return (
    <div className="feature-split">
      <div className="crm-transactions-panel">
        <Panel
          title={crmCopy.profile.transactionsTitle}
          actions={
            <Tabs
              items={crmCopy.profile.orderStatusTabs}
              selected={orderStatus}
              onSelect={setOrderStatus}
              label={crmCopy.profile.orderStatusTabsAria}
            />
          }
        >
          <Table
            columns={crmCopy.profile.transactionsColumns}
            empty={crmCopy.profile.transactionsEmpty}
            rows={filteredOrders.map((order) => ({
              id: order.id,
              cells: [
                <div className="crm-order-meta">
                  <strong>{order.id}</strong>
                  {order.summary && <small className="crm-order-summary">{order.summary}</small>}
                  {order.date && <small>{order.date}</small>}
                </div>,
                <Badge tone={order.source === 'Online' ? 'info' : 'neutral'}>{order.source}</Badge>,
                <Badge tone={order.status === crmCopy.statuses.paid ? 'success' : 'warning'}>{order.status}</Badge>,
                <span className="rp-numeric crm-amount">{rupiah(order.amount)}</span>,
              ],
            }))}
          />
          <p className="feature-muted crm-panel-note">{crmCopy.profile.transactionsNote}</p>
        </Panel>
      </div>
      <Panel title={crmCopy.profile.timelineTitle}>
        {timelineItems.length ? (
          <ol className="crm-timeline-list">
            {timelineItems.map((entry) => (
              <li className="crm-timeline-item" key={entry.id}>
                <span className="crm-timeline-track" aria-hidden="true">
                  <span className={`crm-timeline-dot crm-timeline-dot--${entry.tone}`} />
                </span>
                <div className="crm-timeline-content">
                  {entry.time && <small>{entry.time}</small>}
                  <strong>{entry.title}</strong>
                  <p>{entry.description}</p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="feature-empty">{commonCopy.empty.activity}</p>
        )}
      </Panel>
    </div>
  )
}

export function SupportChatsTab({
  sessions,
  scopeId,
}: Readonly<{
  sessions: readonly SupportSession[]
  scopeId: string
}>) {
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const activeSession = sessions.find(
    (item) => item.id === activeSessionId && item.complaintId && item.messages?.length,
  )

  return (
    <div className="feature-stack">
      <Notice tone="warning">
        <strong>{crmCopy.profile.supportChatsNoticeTitle}</strong>
        <p>{crmCopy.profile.supportChatsNotice}</p>
      </Notice>
      <div className="crm-chat-split">
        <div className="crm-chat-sessions">
          <Panel title={crmCopy.profile.supportChatsSectionTitle(String(sessions.length))}>
            <Table
              columns={crmCopy.profile.supportChatsColumns}
              rows={sessions.map((item) => {
                const canRead = Boolean(item.complaintId && item.messages?.length)
                const isOpen = activeSession?.id === item.id
                return {
                  id: item.id,
                  cells: [
                    <div
                      className="crm-session-id"
                      data-active={isOpen ? 'true' : undefined}
                      data-masked={!canRead ? 'true' : undefined}
                    >
                      <strong>{item.id}</strong>
                      {item.date && <small>{item.date}</small>}
                    </div>,
                    canRead && item.complaintId ? (
                      <Link to={complaintPath(scopeId, item.complaintId)}>{item.complaintId}</Link>
                    ) : (
                      <Badge>{crmCopy.profile.maskedBadge}</Badge>
                    ),
                    canRead ? item.excerpt ?? commonCopy.dash : commonCopy.dash,
                    canRead ? (
                      <Button onClick={() => setActiveSessionId(isOpen ? null : item.id)}>
                        {isOpen ? crmCopy.profile.closeTranscriptAction : crmCopy.profile.readTranscriptAction}
                      </Button>
                    ) : (
                      commonCopy.dash
                    ),
                  ],
                }
              })}
            />
          </Panel>
        </div>
        {activeSession && activeSession.complaintId && activeSession.messages ? (
          <Panel
            title={crmCopy.profile.transcriptTitle(activeSession.id)}
            description={crmCopy.profile.transcriptLinkedNote(activeSession.complaintId)}
            actions={
              <div className="feature-actions">
                <LinkButton to={complaintPath(scopeId, activeSession.complaintId)}>
                  {crmCopy.profile.openComplaintAction}
                </LinkButton>
                <Button onClick={() => setActiveSessionId(null)}>{commonCopy.actions.close}</Button>
              </div>
            }
          >
            <ol className="crm-chat-bubbles">
              {activeSession.messages.map((msg) => {
                const isStaff = msg.sender !== 'Pelanggan'
                return (
                  <li
                    key={msg.id}
                    className={`crm-chat-bubble ${isStaff ? 'crm-chat-bubble--staff' : ''}`}
                  >
                    <div className="crm-chat-bubble-head">
                      <strong>{msg.sender}</strong>
                      <small>{msg.time}</small>
                    </div>
                    <p>{msg.text}</p>
                  </li>
                )
              })}
            </ol>
          </Panel>
        ) : (
          <Panel title={crmCopy.profile.supportChatsTitle}>
            <p className="crm-transcript-placeholder">{crmCopy.profile.transcriptPlaceholder}</p>
          </Panel>
        )}
      </div>
    </div>
  )
}

export function CustomerNotesTab({
  customer,
  complaints,
  scopeId,
}: Readonly<{
  customer: Customer
  complaints: readonly Complaint[]
  scopeId: string
}>) {
  return (
    <Panel title={crmCopy.profile.notesPanelTitle}>
      <div className="crm-service-note">
        <small>{crmCopy.profile.notesServiceLabel}</small>
        <p>{customer.serviceNote || crmCopy.profile.notesEmpty}</p>
      </div>
      {complaints.map((item) => (
        <div className="feature-record" key={item.id}>
          <span>
            {item.id} · {item.status}
          </span>
          <Link className="feature-button" to={complaintPath(scopeId, item.id)}>
            {crmCopy.profile.openComplaintAction}
          </Link>
        </div>
      ))}
    </Panel>
  )
}
