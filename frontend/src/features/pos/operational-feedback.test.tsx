import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../application/contracts'
import { createMockApi } from '../../application/mock'
import { DesignProvider } from '../../design'
import { CashPaymentDialog } from './CashPaymentDialog'
import { PosTerminalScreen } from './PosTerminalScreen'

const scope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }
afterEach(cleanup)

describe('operational feedback follows real state immediately', () => {
  it('keeps every rapid product/quantity action and updates the exact total without timers', () => {
    const api = createMockApi()
    const session = api.authenticate('andi@harapan.test', 'Ritel-Demo-2026')
    render(<DesignProvider><MemoryRouter><PosTerminalScreen data={api.pos(session, scope)} api={api} session={session} scope={scope} onRefresh={() => {}} /></MemoryRouter></DesignProvider>)
    const product = screen.getByRole('button', { name: /Beras Pandan Wangi 5 kg/i })
    act(() => { for (let index = 0; index < 5; index++) fireEvent.click(product) })
    const cart = within(screen.getByRole('complementary', { name: 'Keranjang Penjualan' }))
    expect(cart.getByText('5', { exact: true })).toBeInTheDocument()
    const increase = cart.getByRole('button', { name: /Tambah.*Beras/i })
    act(() => { for (let index = 0; index < 5; index++) fireEvent.click(increase) })
    expect(cart.getByText('10', { exact: true })).toBeInTheDocument()
    expect(cart.getByRole('status', { name: /Total/ })).toHaveTextContent('Rp 720.000')
    const decrease = cart.getByRole('button', { name: /Kurangi.*Beras/i })
    act(() => { for (let index = 0; index < 3; index++) fireEvent.click(decrease) })
    expect(cart.getByText('7', { exact: true })).toBeInTheDocument()
    expect(cart.getByRole('status', { name: /Total/ })).toHaveTextContent('Rp 504.000')
    fireEvent.click(cart.getByRole('button', { name: /Hapus.*Beras/i }))
    expect(cart.getByRole('status', { name: /Total/ })).toHaveTextContent('Rp 0')
    expect(api.pos(session, scope).activeShift?.paidTotal).toBe(4825000)
  })

  it('shows adapter failure and permits immediate retry without claiming payment success', async () => {
    const user = userEvent.setup()
    const submit = vi.fn().mockImplementationOnce(() => { throw new ApiError('CONFLICT', 'Stok berubah.') })
    render(<DesignProvider><CashPaymentDialog totalAmount={72000} itemUnits={1} customerName="Pembeli" idempotencyKey="payment-feedback" onSubmitPayment={submit} onCheckStatus={() => false} onClose={() => {}} /></DesignProvider>)
    const button = screen.getByRole('button', { name: 'Selesaikan Pembayaran' })
    await user.click(button)
    expect(screen.getByRole('alert')).toHaveTextContent('Stok berubah.')
    expect(button).toBeEnabled()
    expect(screen.queryByText('Transaksi Berhasil')).not.toBeInTheDocument()
    await user.click(button)
    expect(submit).toHaveBeenCalledTimes(2)
    expect(submit).toHaveBeenLastCalledWith(72000, false)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('locks uncertain payment dismissal and restores retry only after a negative status response', async () => {
    const user = userEvent.setup()
    const close = vi.fn()
    const submit = vi.fn(() => { throw new ApiError('NETWORK_UNCERTAIN', 'Koneksi terputus.') })
    const check = vi.fn(() => false)
    render(<DesignProvider><CashPaymentDialog totalAmount={72000} itemUnits={1} customerName="Pembeli" idempotencyKey="uncertain-feedback" onSubmitPayment={submit} onCheckStatus={check} onClose={close} /></DesignProvider>)
    await user.click(screen.getByRole('button', { name: 'Selesaikan Pembayaran' }))
    expect(screen.getByRole('button', { name: 'Bayar Ulang (Terkunci)' })).toHaveAttribute('aria-disabled', 'true')
    await user.keyboard('{Escape}{F4}{F8}')
    expect(close).not.toHaveBeenCalled()
    expect(submit).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Cek Status Transaksi' }))
    expect(check).toHaveBeenCalledTimes(1)
    expect(screen.getByText(/Transaksi belum tercatat/)).toHaveAttribute('role', 'status')
    expect(screen.getByRole('button', { name: 'Selesaikan Pembayaran' })).toBeEnabled()
  })
})
