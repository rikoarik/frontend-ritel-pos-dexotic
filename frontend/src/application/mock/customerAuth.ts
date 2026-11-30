import { apiErrorCopy } from '../../copy/apiErrors'
import { ApiError } from '../contracts'
import type {
  CustomerAccountView,
  CustomerApi,
  CustomerAuthResult,
  CustomerPasswordResetResult,
  CustomerRegisterValues,
  CustomerSession,
} from '../contracts'
import type { CustomerAccountRecord, MockContext } from './context'
import { CUSTOMER_RESET_MS } from './context'

function accountView(account: CustomerAccountRecord): CustomerAccountView {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    phone: account.phone,
    address: account.address,
    emailVerified: account.emailVerified,
    memberId: account.memberId,
    membershipStatus: account.membershipStatus,
  }
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function validateRegistration(values: CustomerRegisterValues) {
  if (!values.name.trim()) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.customerNameRequired)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(values.email))) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.customerEmailRequired)
  if (!values.phone.trim()) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.customerPhoneRequired)
  if (values.password.length < 8) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.customerPasswordWeak)
}

export function createCustomerAuthApi(context: MockContext): Pick<CustomerApi,
  | 'customerLogin'
  | 'customerRegister'
  | 'customerRefresh'
  | 'customerSignOut'
  | 'customerRequestPasswordReset'
  | 'customerResetPassword'
  | 'customerProfile'
  | 'customerUpdateProfile'
> {
  const { customerAccounts, customerSessions, customerRefreshTokens, now } = context
  let resetSequence = 0

  function result(account: CustomerAccountRecord, refreshExpiresAt?: number): CustomerAuthResult {
    return { session: context.issueCustomerSession(account, { refreshExpiresAt }), customer: accountView(account) }
  }

  return {
    customerLogin(email, password) {
      const account = [...customerAccounts.values()].find((candidate) => candidate.email === normalizeEmail(email))
      if (!account || account.password !== password) {
        throw new ApiError('UNAUTHENTICATED', apiErrorCopy.invalidCredentials)
      }
      return result(account)
    },

    customerRegister(values) {
      validateRegistration(values)
      const email = normalizeEmail(values.email)
      if ([...customerAccounts.values()].some((candidate) => candidate.email === email)) {
        throw new ApiError('CONFLICT', apiErrorCopy.customerEmailExists)
      }
      const account: CustomerAccountRecord = {
        id: `cust-${customerAccounts.size + 1}`,
        name: values.name.trim(),
        email,
        phone: values.phone.trim(),
        emailVerified: false,
        password: values.password,
      }
      customerAccounts.set(account.id, account)
      return result(account)
    },

    customerRefresh(refreshToken) {
      const accessToken = customerRefreshTokens.get(refreshToken)
      const record = accessToken ? customerSessions.get(accessToken) : undefined
      if (!record || record.revoked || record.session.refreshToken !== refreshToken) {
        throw new ApiError('UNAUTHENTICATED', apiErrorCopy.customerSessionExpired)
      }
      const current = now()
      if (current >= record.session.refreshExpiresAt || current >= record.session.idleExpiresAt) {
        context.revokeCustomerSession(record.session)
        throw new ApiError('UNAUTHENTICATED', apiErrorCopy.customerSessionExpired)
      }
      const account = customerAccounts.get(record.session.customerId)
      if (!account) throw new ApiError('UNAUTHENTICATED', apiErrorCopy.customerSessionExpired)
      // Rotate both tokens; the old refresh token can no longer be used.
      context.revokeCustomerSession(record.session)
      return result(account, record.session.refreshExpiresAt)
    },

    customerSignOut(session: CustomerSession) {
      context.revokeCustomerSession(session)
    },

    customerRequestPasswordReset(email): CustomerPasswordResetResult {
      const account = [...customerAccounts.values()].find((candidate) => candidate.email === normalizeEmail(email))
      if (account) {
        // Mock-only token. It is never returned to the UI and no email is sent.
        resetSequence += 1
        customerAccounts.set(account.id, {
          ...account,
          resetToken: `mock-reset-${account.id}-${resetSequence}-${context.random().toString(36).slice(2)}`,
          resetExpiresAt: now() + CUSTOMER_RESET_MS,
        })
      }
      return {
        delivered: false,
        neutralMessage: apiErrorCopy.customerResetNeutral,
      }
    },

    customerResetPassword(values) {
      if (values.password.length < 8) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.customerPasswordWeak)
      const account = [...customerAccounts.values()].find((candidate) => candidate.resetToken === values.token.trim())
      if (!account || !account.resetExpiresAt || now() >= account.resetExpiresAt) {
        throw new ApiError('VALIDATION_ERROR', apiErrorCopy.customerResetInvalid)
      }
      customerAccounts.set(account.id, { ...account, password: values.password, resetToken: undefined, resetExpiresAt: undefined })
      for (const [accessToken, record] of customerSessions) {
        if (record.session.customerId === account.id) {
          context.revokeCustomerSession(record.session)
          customerSessions.delete(accessToken)
        }
      }
    },

    customerProfile(session) {
      return accountView(context.requireCustomer(session))
    },

    customerUpdateProfile(session, values) {
      const account = context.requireCustomer(session)
      if (!values.name.trim()) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.customerNameRequired)
      if (!values.phone.trim()) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.customerPhoneRequired)
      const updated: CustomerAccountRecord = {
        ...account,
        name: values.name.trim(),
        phone: values.phone.trim(),
        address: values.address?.trim() || undefined,
      }
      customerAccounts.set(account.id, updated)
      return accountView(updated)
    },
  }
}
