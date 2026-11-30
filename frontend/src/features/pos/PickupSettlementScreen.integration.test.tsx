import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../application/contracts'
import { createMockApi } from '../../application/mock'
import { DesignProvider } from '../../design'
import { PickupSettlementScreen } from './PickupSettlementScreen'

const scope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }
afterEach(() => { cleanup(); vi.restoreAllMocks() })

function setup(initialOrderId?: string) {
  const api = createMockApi()
  const session = api.authenticate('andi@harapan.test', 'Ritel-Demo-2026')
  const data = api.pos(session, scope)
  render(
    <DesignProvider>
      <MemoryRouter>
        <PickupSettlementScreen api={api} session={session} scope={scope} data={data} initialOrderId={initialOrderId} onRefresh={() => {}} />
      </MemoryRouter>
    </DesignProvider>,
  )
  return { api, session }
}

describe('pickup credential presentation integration', () => {
  it('does not turn a queue selection or deep link into credential proof', async () => {
    const user = userEvent.setup()
    const { api } = setup('ORD-2026-0211')
    const verification = vi.spyOn(api, 'verifyPickupCode')
    expect(screen.getByLabelText('Kode ambil dari pelanggan')).toHaveValue('')
    const identity = screen.getByLabelText('Kode ambil dan identitas pembeli telah dicocokkan.')
    expect(identity).toBeDisabled()
    expect(verification).not.toHaveBeenCalled()
    await user.type(screen.getByLabelText('Kode ambil dari pelanggan'), '00000000')
    await user.click(screen.getByRole('button', { name: 'Verifikasi Kode Ambil' }))
    expect(verification).toHaveBeenLastCalledWith(expect.anything(), scope, { orderId: 'ORD-2026-0211', pickupCode: '00000000' })
    expect(identity).toBeDisabled()
    await user.clear(screen.getByLabelText('Kode ambil dari pelanggan'))
    await user.type(screen.getByLabelText('Kode ambil dari pelanggan'), 'AMB-4821')
    await user.click(screen.getByRole('button', { name: 'Verifikasi Kode Ambil' }))
    expect(identity).toBeEnabled()
    await user.click(identity)
    await user.click(screen.getByLabelText('Fisik seluruh barang di loker telah diperiksa bersama pembeli.'))
    expect(screen.getByRole('button', { name: 'Serah & Selesaikan Pembayaran' })).not.toHaveAttribute('aria-disabled', 'true')
    // Editing an already verified code invalidates proof immediately.
    await user.type(screen.getByLabelText('Kode ambil dari pelanggan'), '0')
    expect(identity).toBeDisabled()
    expect(identity).not.toBeChecked()
    // Selecting from queue never refills the secret.
    await user.click(screen.getByRole('button', { name: 'ORD-2026-0211 · Bapak Ahmad Fauzi' }))
    expect(screen.getByLabelText('Kode ambil dari pelanggan')).toHaveValue('')
    expect(identity).toBeDisabled()
  })

  it('locks uncertain settlement and checks the original scoped key before allowing recovery', async () => {
    const user = userEvent.setup()
    const { api } = setup('ORD-2026-0211')
    const settle = vi.spyOn(api, 'settlePickupOrder').mockImplementation(() => {
      throw new ApiError('NETWORK_UNCERTAIN', 'Pembayaran perlu diperiksa.')
    })
    const status = vi.spyOn(api, 'checkPosTransactionStatus').mockReturnValue(null)
    await user.type(screen.getByLabelText('Kode ambil dari pelanggan'), 'AMB-4821')
    await user.click(screen.getByRole('button', { name: 'Verifikasi Kode Ambil' }))
    await user.click(screen.getByLabelText('Kode ambil dan identitas pembeli telah dicocokkan.'))
    await user.click(screen.getByLabelText('Fisik seluruh barang di loker telah diperiksa bersama pembeli.'))
    await user.click(screen.getByRole('button', { name: 'Serah & Selesaikan Pembayaran' }))
    expect(settle).toHaveBeenCalledTimes(1)
    expect(screen.getByLabelText('Kode ambil dari pelanggan')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Serah & Selesaikan Pembayaran' })).toHaveAttribute('aria-disabled', 'true')
    await user.click(screen.getByRole('button', { name: 'Cek Status Transaksi' }))
    expect(status).toHaveBeenCalledWith(expect.anything(), scope, settle.mock.calls[0][2].idempotencyKey, 'pickup')
    expect(screen.getByLabelText('Kode ambil dari pelanggan')).toBeEnabled()
    await user.click(screen.getByRole('button', { name: 'Serah & Selesaikan Pembayaran' }))
    expect(settle.mock.calls[1][2]).toEqual(settle.mock.calls[0][2])
  })
})
