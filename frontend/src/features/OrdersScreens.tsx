import { useState } from 'react'
import { type WorkspaceScreenProps } from '../application/contracts'
import { ordersCopy } from '../copy/orders'
import './orders.css'
import { OrderDetail } from './orders/OrderDetail'
import { OrderPrepare } from './orders/OrderPrepare'
import { OrdersQueue } from './orders/OrdersQueue'
import { type OrdersContext } from './orders/presentation'
import { Missing, workspace } from './ui'

export function OrdersScreens(props: WorkspaceScreenProps) {
  const [version, setVersion] = useState(0)
  void version
  const refresh = () => setVersion((count) => count + 1)
  const data = props.api.orders(props.session, props.scope)
  const ctx: OrdersContext = { ...props, data, refresh }
  const segments = props.section.split('/').filter(Boolean)

  if (segments.length === 1 && segments[0] === 'orders') {
    return <OrdersQueue {...ctx} />
  }

  if (segments[0] === 'orders' && segments[1]) {
    const orderId = decodeURIComponent(segments[1])
    const order = data.orders.find((item) => item.id === orderId)
    if (!order) {
      return <Missing back={workspace(props.scope.storeId, 'orders')} label={ordersCopy.missingBackLabel} />
    }
    if (segments.length === 2) {
      return <OrderDetail {...ctx} order={order} />
    }
    if (segments.length === 3 && segments[2] === 'prepare') {
      return <OrderPrepare {...ctx} order={order} />
    }
  }

  return <Missing back={workspace(props.scope.storeId, 'orders')} label={ordersCopy.missingBackLabel} />
}

