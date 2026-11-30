import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ApiError, type CustomerApi, type CustomerAccountView, type CustomerOrderView as ApiOrder, type CustomerSession } from '../../application/contracts'
import { customerAccountCopy as copy } from '../../copy/customerAccount'
import { customerAuthCopy } from '../../copy/customerAuth'
import { commonCopy } from '../../copy/common'
import { ErrorState, Notice, Page } from '../ui'
import { CustomerAccountScreens } from './CustomerAccountScreens'
import type { CustomerAccountSection } from './types'

export type CustomerAccountRouteProps = Readonly<{
  api: CustomerApi
  session: CustomerSession | null
  onSignOut: () => void
  onSessionExpired: () => void
}>

type Snapshot = Readonly<{ profile: CustomerAccountView; orders: readonly ApiOrder[] }>

function load(api: CustomerApi, session: CustomerSession, section: string): Snapshot {
  const profile = api.customerProfile(session)
  if (section.startsWith('orders/') && section !== 'orders/history') {
    const id = decodeURIComponent(section.split('/')[1] ?? '')
    return { profile, orders: [api.customerOrder(session, id)] }
  }
  return { profile, orders: api.customerOrders(session) }
}

export function CustomerAccountRoute(props: CustomerAccountRouteProps) {
  const location = useLocation()
  return <AccountRouteContent key={`${props.session?.accessToken ?? 'guest'}:${location.pathname}`} {...props} />
}

function AccountRouteContent({ api, session, onSignOut, onSessionExpired }: CustomerAccountRouteProps) {
  const location = useLocation()
  const section = location.pathname.replace(/^\/customer\/?/, '') || 'account'
  const [initial] = useState(() => {
    if (!session) return { snapshot: null, error: null }
    try { return { snapshot: load(api, session, section), error: null } }
    catch (error) { return { snapshot: null, error } }
  })
  const [snapshot, setSnapshot] = useState<Snapshot | null>(initial.snapshot)
  const [failure, setFailure] = useState<unknown>(initial.error)
  const expired = failure instanceof ApiError && failure.code === 'UNAUTHENTICATED'
  useEffect(() => { if (expired) onSessionExpired() }, [expired, onSessionExpired])

  const navigation = <nav className="customer-account-navigation" aria-label={copy.navigation.account}>
    <Link to={copy.defaultStorePath}>{copy.navigation.store}</Link>
    <Link to="/customer/orders">{copy.navigation.orders}</Link>
    <Link to="/customer/account">{copy.navigation.account}</Link>
  </nav>
  if (!session || expired) return <Page title={copy.account.title}>
    <Notice>{copy.sessionExpired}</Notice><Link to={`/customer/login?next=${encodeURIComponent(location.pathname)}`}>{copy.navigation.signIn}</Link>
  </Page>
  if (!snapshot || failure) return <Page title={copy.account.title}>{navigation}<ErrorState title={commonCopy.feedback.loadErrorTitle} description={copy.loadFailed} actionLabel={copy.retry} onRetry={() => {
    try { setSnapshot(load(api, session, section)); setFailure(null) }
    catch (error) { setFailure(error) }
  }} /></Page>
  const allowed = /^(?:account(?:\/(?:edit|history|membership|security))?|orders(?:\/history|\/[^/]+(?:\/(?:receipt|support))?)?)$/.test(section)
  if (!allowed) return <Page title={copy.account.title}>{navigation}<Notice>{copy.orders.unavailable}</Notice></Page>

  function save(values: Readonly<{ name: string; phone: string; address?: string }>) {
    if (!session) return
    try {
      const profile = api.customerUpdateProfile(session, values)
      setSnapshot(current => current && { ...current, profile })
    } catch (error) {
      if (error instanceof ApiError && error.code === 'UNAUTHENTICATED') setFailure(error)
      throw error
    }
  }
  function cancel(orderId: string) {
    if (!session) return
    try {
      const order = api.customerCancelOrder(session, { orderId, idempotencyKey: `customer-cancel:${session.customerId}:${orderId}` })
      setSnapshot(current => current && { ...current, orders: current.orders.map(item => item.id === order.id ? order : item) })
    } catch (error) { setFailure(error) }
  }

  return <div className="customer-account-route">
    {navigation}
    {!snapshot.profile.emailVerified && <Notice>{customerAuthCopy.unverifiedNotice}</Notice>}
    <CustomerAccountScreens
      section={section as CustomerAccountSection}
      profile={snapshot.profile}
      orders={snapshot.orders.map(order => ({ ...order, status: order.statusLabel }))}
      membership={snapshot.profile.membershipStatus ? { status: snapshot.profile.membershipStatus, memberId: snapshot.profile.memberId } : undefined}
      onSaveProfile={save}
      onCancelOrder={cancel}
      onSignOut={() => { api.customerSignOut(session); onSignOut() }}
      basePath="/customer"
    />
  </div>
}
