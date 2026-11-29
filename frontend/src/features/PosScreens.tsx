import { useCallback, useState } from 'react'
import { type WorkspaceScreenProps } from '../application/contracts'
import './pos.css'
import { ClosedShiftDetailScreen } from './pos/ClosedShiftDetailScreen'
import { PickupSettlementScreen } from './pos/PickupSettlementScreen'
import { PosHistoryScreen } from './pos/PosHistoryScreen'
import { PosTerminalScreen } from './pos/PosTerminalScreen'
import { ReceiptDetailScreen } from './pos/ReceiptDetailScreen'
import { ReturnReviewScreen } from './pos/ReturnReviewScreen'
import { SaleSuccessScreen } from './pos/SaleSuccessScreen'
import { ShiftOpenScreen } from './pos/ShiftOpenScreen'
import { ShiftSummaryScreen } from './pos/ShiftSummaryScreen'

export function PosScreens({ section, session, api, scope }: WorkspaceScreenProps) {
  const [, setVersion] = useState(0)
  const refresh = useCallback(() => setVersion((value) => value + 1), [])
  const data = api.pos(session, scope)

  if (section === 'pos/shift/open') {
    return <ShiftOpenScreen data={data} session={session} scope={scope} api={api} onRefresh={refresh} />
  }

  if (section === 'pos/shift' || section === 'pos/shift/close') {
    return <ShiftSummaryScreen data={data} scope={scope} />
  }

  if (section === 'pos/pickup' || section.startsWith('pos/pickup/')) {
    const orderId = section.startsWith('pos/pickup/') ? decodeURIComponent(section.slice('pos/pickup/'.length)) : undefined
    return (
      <PickupSettlementScreen
        data={data}
        session={session}
        scope={scope}
        api={api}
        initialOrderId={orderId}
        onRefresh={refresh}
      />
    )
  }

  if (section === 'pos/sales') {
    return <PosHistoryScreen data={data} scope={scope} />
  }

  if (section.startsWith('pos/shifts/')) {
    const shiftId = decodeURIComponent(section.slice('pos/shifts/'.length))
    return <ClosedShiftDetailScreen data={data} scope={scope} shiftId={shiftId} />
  }

  const successMatch = /^pos\/sales\/([^/]+)\/success$/.exec(section)
  if (successMatch) {
    return <SaleSuccessScreen data={data} scope={scope} saleId={decodeURIComponent(successMatch[1])} />
  }

  const returnMatch = /^pos\/sales\/([^/]+)\/return$/.exec(section)
  if (returnMatch) {
    return <ReturnReviewScreen data={data} scope={scope} saleId={decodeURIComponent(returnMatch[1])} />
  }

  const saleMatch = /^pos\/sales\/([^/]+)$/.exec(section)
  if (saleMatch) {
    return <ReceiptDetailScreen data={data} scope={scope} saleId={decodeURIComponent(saleMatch[1])} />
  }

  return <PosTerminalScreen data={data} session={session} scope={scope} api={api} onRefresh={refresh} />
}

