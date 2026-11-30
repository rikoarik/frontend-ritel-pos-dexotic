import { describe, expect, it } from 'vitest'
import { createMockContext, CUSTOMER_ACCESS_MS, CUSTOMER_IDLE_MS, CUSTOMER_RESET_MS } from '../../application/mock/context'
import { createCustomerAuthApi } from '../../application/mock/customerAuth'
import { demoPassword } from '../../application/fixtures/identity'

const email = 'siti.aminah@wargamandiri.id'
const registration = { name: 'Pelanggan Baru', email: 'baru@example.test', phone: '081234567890', password: 'password-baru' }

describe('customer authentication lifecycle', () => {
  it('projects only owner display fields and keeps registration unverified', () => {
    const api = createCustomerAuthApi(createMockContext())
    const verified = api.customerLogin(` ${email.toUpperCase()} `, demoPassword)
    expect(verified.customer.emailVerified).toBe(true)
    expect(verified.customer).not.toHaveProperty('password')
    expect(verified.customer).not.toHaveProperty('resetToken')
    const registered = api.customerRegister(registration)
    expect(registered.session.emailVerified).toBe(false)
    expect(registered.customer).not.toHaveProperty('role')
    expect(() => api.customerRegister({ ...registration, email: ' BARU@EXAMPLE.TEST ' })).toThrow()
    expect(() => api.customerRegister({ ...registration, email: 'not-an-email' })).toThrow()
  })

  it('rotates after access expiry without extending absolute refresh lifetime', () => {
    let clock = 1_000
    const api = createCustomerAuthApi(createMockContext({ now: () => clock }))
    const first = api.customerLogin(email, demoPassword).session
    clock += CUSTOMER_ACCESS_MS
    expect(() => api.customerProfile(first)).toThrow()
    const rotated = api.customerRefresh(first.refreshToken).session
    expect(rotated.accessToken).not.toBe(first.accessToken)
    expect(rotated.refreshExpiresAt).toBe(first.refreshExpiresAt)
    expect(() => api.customerRefresh(first.refreshToken)).toThrow()
    expect(api.customerProfile(rotated).email).toBe(email)
  })

  it('expires idle sessions and revokes sign-out refresh tokens', () => {
    let clock = 1_000
    const api = createCustomerAuthApi(createMockContext({ now: () => clock }))
    const first = api.customerLogin(email, demoPassword).session
    clock += CUSTOMER_IDLE_MS
    expect(() => api.customerRefresh(first.refreshToken)).toThrow()
    const second = api.customerLogin(email, demoPassword).session
    api.customerSignOut(second)
    expect(() => api.customerRefresh(second.refreshToken)).toThrow()
    expect(() => api.customerProfile(second)).toThrow()
  })

  it('keeps recovery neutral, rotates tokens and never reports email delivery', () => {
    const context = createMockContext({ now: () => 1_000, random: () => .5 })
    const api = createCustomerAuthApi(context)
    expect(api.customerRequestPasswordReset(email)).toEqual(api.customerRequestPasswordReset('unknown@example.test'))
    expect(api.customerRequestPasswordReset(email).delivered).toBe(false)
    const old = context.customerAccounts.get('siti-aminah')!.resetToken!
    api.customerRequestPasswordReset(email)
    expect(context.customerAccounts.get('siti-aminah')!.resetToken).not.toBe(old)
    expect(() => api.customerResetPassword({ token: old, password: 'password-baru' })).toThrow()
  })

  it('consumes a valid reset once, revokes every session and preserves immutable email', () => {
    const context = createMockContext({ now: () => 1_000 })
    const api = createCustomerAuthApi(context)
    const first = api.customerLogin(email, demoPassword).session
    const second = api.customerLogin(email, demoPassword).session
    api.customerResetPassword({ token: 'mock-reset-siti-aminah', password: 'password-baru' })
    expect(() => api.customerProfile(first)).toThrow()
    expect(() => api.customerRefresh(second.refreshToken)).toThrow()
    expect(() => api.customerResetPassword({ token: 'mock-reset-siti-aminah', password: 'password-baru' })).toThrow()
    const next = api.customerLogin(email, 'password-baru').session
    expect(api.customerUpdateProfile(next, { name: 'Nama Baru', phone: '08000', address: 'Alamat Baru' }).email).toBe(email)
  })

  it('expires the seeded reset token at exactly thirty minutes', () => {
    let clock = 1_000
    const api = createCustomerAuthApi(createMockContext({ now: () => clock }))
    clock += CUSTOMER_RESET_MS
    expect(() => api.customerResetPassword({ token: 'mock-reset-siti-aminah', password: 'password-baru' })).toThrow()
  })
})
