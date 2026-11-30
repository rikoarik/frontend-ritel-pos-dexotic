import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { DesignProvider } from '../../design'
import { createMockApi } from '../../application/mock'
import { demoPassword } from '../../application/fixtures/identity'
import { customerAuthCopy as copy } from '../../copy/customerAuth'
import { CustomerAuthRoute } from './CustomerAuthRoute'
import { safeCustomerNext } from './navigation'

function Location() { return <output data-testid="location">{useLocation().pathname}</output> }
function mount(path: string) {
  const api = createMockApi()
  const onSignIn = vi.fn()
  const onSignOut = vi.fn()
  render(<DesignProvider><MemoryRouter initialEntries={[path]}><CustomerAuthRoute api={api} session={null} onSignIn={onSignIn} onSignOut={onSignOut} /><Location /></MemoryRouter></DesignProvider>)
  return { api, onSignIn, onSignOut, user: userEvent.setup() }
}

describe('customer auth forms', () => {
  it('signs in a real mock customer and restores the requested store route', async () => {
    const { user, onSignIn } = mount('/customer/login?next=%2Fs%2Fsembako-barat%2Fcheckout')
    await user.type(screen.getByLabelText(copy.email), 'siti.aminah@wargamandiri.id')
    await user.type(screen.getByLabelText(copy.password), demoPassword)
    await user.click(screen.getByRole('button', { name: copy.signIn }))
    expect(onSignIn).toHaveBeenCalledOnce()
    expect(onSignIn.mock.calls[0][0].customerId).toBe('siti-aminah')
    expect(screen.getByTestId('location')).toHaveTextContent('/s/sembako-barat/checkout')
  })
  it('toggles password visibility via accessible icon button inside the field', async () => {
    const { user } = mount('/customer/login')
    const passwordInput = screen.getByLabelText(copy.password) as HTMLInputElement
    expect(passwordInput.type).toBe('password')

    const toggle = screen.getByRole('button', { name: copy.showPassword })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(toggle.querySelector('svg')).toBeInTheDocument()

    await user.click(toggle)
    expect(passwordInput.type).toBe('text')
    expect(screen.getByRole('button', { name: copy.hidePassword })).toHaveAttribute('aria-pressed', 'true')
  })

  it('toggles password and confirm password independently on registration', async () => {
    const { user } = mount('/customer/register')
    const passwordInput = screen.getByLabelText(copy.password) as HTMLInputElement
    const confirmInput = screen.getByLabelText(copy.confirmPassword) as HTMLInputElement
    const toggles = screen.getAllByRole('button', { name: copy.showPassword })
    expect(toggles).toHaveLength(2)

    await user.click(toggles[0])
    expect(passwordInput.type).toBe('text')
    expect(confirmInput.type).toBe('password')

    await user.click(toggles[1])
    expect(confirmInput.type).toBe('text')
  })

  it('shows adapter login failures without creating a session', async () => {
    const { user, onSignIn } = mount('/customer/login')
    await user.type(screen.getByLabelText(copy.email), 'unknown@example.test')
    await user.type(screen.getByLabelText(copy.password), 'invalid-password')
    await user.click(screen.getByRole('button', { name: copy.signIn }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(onSignIn).not.toHaveBeenCalled()
  })
  it('validates repeated passwords before registration', async () => {
    const { user, onSignIn } = mount('/customer/register')
    await user.type(screen.getByLabelText(copy.name), 'Nama Pelanggan')
    await user.type(screen.getByLabelText(copy.phone), '081234567890')
    await user.type(screen.getByLabelText(copy.email), 'baru@example.test')
    await user.type(screen.getByLabelText(copy.password), 'password-baru')
    await user.type(screen.getByLabelText(copy.confirmPassword), 'password-lain')
    await user.click(screen.getByRole('button', { name: copy.register }))
    expect(screen.getByRole('alert')).toHaveTextContent(copy.passwordMismatch)
    expect(onSignIn).not.toHaveBeenCalled()
  })
  it('reports neutral recovery and never claims a sent email', async () => {
    const { user } = mount('/customer/recovery')
    await user.type(screen.getByLabelText(copy.email), 'unknown@example.test')
    await user.click(screen.getByRole('button', { name: copy.sendReset }))
    expect(screen.getByText(copy.resetNeutral)).toHaveAttribute('role', 'status')
    expect(screen.getByRole('button', { name: copy.sendReset })).toHaveAttribute('aria-disabled', 'true')
  })
  it('requires a valid reset token, resets then returns to login', async () => {
    const { api, onSignOut } = mount('/customer/reset?token=mock-reset-siti-aminah')
    fireEvent.change(screen.getByLabelText(copy.password), { target: { value: 'password-baru' } })
    fireEvent.change(screen.getByLabelText(copy.confirmPassword), { target: { value: 'password-baru' } })
    fireEvent.submit(screen.getByRole('button', { name: copy.savePassword }).closest('form')!)
    expect(screen.getByTestId('location')).toHaveTextContent('/customer/login')
    expect(screen.getByText(copy.resetSuccess)).toHaveAttribute('role', 'status')
    expect(onSignOut).toHaveBeenCalledOnce()
    expect(api.customerLogin('siti.aminah@wargamandiri.id', 'password-baru').session.customerId).toBe('siti-aminah')
  })
})

describe('customer auth live validation', () => {
  it('validates login email on blur, clears live on valid input, and focuses first invalid field on submit', async () => {
    const { user } = mount('/customer/login')
    const emailInput = screen.getByLabelText(/Email/)
    await user.type(emailInput, 'bukan-email')
    fireEvent.blur(emailInput)
    expect(emailInput).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText(copy.emailInvalid)).toHaveAttribute('role', 'alert')

    await user.clear(emailInput)
    await user.type(emailInput, 'siti@wargamandiri.id')
    expect(emailInput).not.toHaveAttribute('aria-invalid')
    expect(screen.queryByText(copy.emailInvalid)).not.toBeInTheDocument()

    await user.clear(emailInput)
    await user.click(screen.getByRole('button', { name: copy.signIn }))
    expect(emailInput).toHaveFocus()
    expect(emailInput).toHaveAttribute('aria-invalid', 'true')
  })

  it('shows immediate confirm-password mismatch and short password validation on register', async () => {
    const { user } = mount('/customer/register')
    const passwordInput = screen.getByLabelText(new RegExp(`^${copy.password}`))
    const confirmInput = screen.getByLabelText(new RegExp(`^${copy.confirmPassword}`))
    await user.type(passwordInput, '1234')
    fireEvent.blur(passwordInput)
    expect(passwordInput).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText(copy.passwordTooShort)).toHaveAttribute('role', 'alert')

    await user.type(passwordInput, '5678')
    expect(passwordInput).not.toHaveAttribute('aria-invalid')

    await user.type(confirmInput, 'different')
    expect(confirmInput).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText(copy.passwordMismatch)).toHaveAttribute('role', 'alert')

    await user.clear(confirmInput)
    await user.type(confirmInput, '12345678')
    expect(confirmInput).not.toHaveAttribute('aria-invalid')
  })
})

describe('customer return navigation', () => {
  it.each(['https://evil.test', '//evil.test', '/workspace/081/pos', '/s/../workspace/081', '/customer/recovery', '/s/\\evil.test', '/s/%5cevil.test', '/s/%00'])('rejects unsafe return target %s', target => {
    expect(safeCustomerNext(target, '/customer/account')).toBe('/customer/account')
  })
})
