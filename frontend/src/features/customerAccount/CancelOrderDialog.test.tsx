import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { DesignProvider } from '../../design'
import { customerAccountCopy as copy } from '../../copy/customerAccount'
import { CustomerAccountScreens } from './CustomerAccountScreens'

function mount() {
  const onCancelOrder = vi.fn()
  render(<DesignProvider><MemoryRouter><CustomerAccountScreens
    section="orders/owned-new-order"
    profile={{ name: 'Pelanggan', email: 'customer@example.test', phone: '081234567890' }}
    orders={[{ id: 'owned-new-order', status: copy.status.new, paymentStatus: copy.status.unpaid, createdAt: '29 November 2026', total: 12000, items: [], canCancel: true }]}
    onCancelOrder={onCancelOrder}
  /></MemoryRouter></DesignProvider>)
  return { onCancelOrder, user: userEvent.setup(), trigger: screen.getByRole('button', { name: copy.orders.cancel }) }
}

describe('customer cancellation confirmation', () => {
  it('opens from the keyboard, traps focus, and restores the trigger on Escape without cancellation', async () => {
    const { user, trigger, onCancelOrder } = mount()
    trigger.focus()
    await user.keyboard('{Enter}')
    const dialog = screen.getByRole('dialog', { name: copy.cancelConfirmation.title })
    const dismiss = within(dialog).getByRole('button', { name: copy.cancelConfirmation.dismiss })
    const confirm = within(dialog).getByRole('button', { name: copy.cancelConfirmation.confirm })
    expect(dismiss).toHaveFocus()
    expect(onCancelOrder).not.toHaveBeenCalled()
    await user.tab({ shift: true })
    expect(confirm).toHaveFocus()
    await user.tab()
    expect(dismiss).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(onCancelOrder).not.toHaveBeenCalled()
  })

  it('dismisses the safe action with Enter and only cancels after explicit keyboard confirmation', async () => {
    const { user, trigger, onCancelOrder } = mount()
    trigger.focus()
    await user.keyboard('{Enter}{Enter}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(onCancelOrder).not.toHaveBeenCalled()
    await user.keyboard('{Enter}')
    await user.tab()
    expect(screen.getByRole('button', { name: copy.cancelConfirmation.confirm })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onCancelOrder).toHaveBeenCalledExactlyOnceWith('owned-new-order')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(document.body.style.overflow).not.toBe('hidden')
    expect(document.querySelector('[inert]')).not.toBeInTheDocument()
  })
})
