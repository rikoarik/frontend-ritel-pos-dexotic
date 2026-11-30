import type { CustomerSession } from '../../application/contracts'

const STORAGE_KEY = 'rp.customer-session.v1'

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage
  } catch {
    return null
  }
}

function isSession(value: unknown): value is CustomerSession {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<CustomerSession>
  return typeof candidate.accessToken === 'string' && candidate.accessToken.length > 0
    && typeof candidate.refreshToken === 'string' && candidate.refreshToken.length > 0
    && typeof candidate.customerId === 'string' && candidate.customerId.length > 0
    && typeof candidate.name === 'string'
    && typeof candidate.email === 'string'
    && typeof candidate.emailVerified === 'boolean'
    && typeof candidate.accessExpiresAt === 'number' && Number.isFinite(candidate.accessExpiresAt)
    && typeof candidate.idleExpiresAt === 'number' && Number.isFinite(candidate.idleExpiresAt)
    && typeof candidate.refreshExpiresAt === 'number' && Number.isFinite(candidate.refreshExpiresAt)
}

/**
 * Customer sessions are tab-scoped in the mock preview so a role switch within
 * the same SPA instance does not silently promote a customer into staff access.
 * Tokens are mock values only; production storage policy remains for security review.
 */
export function readStoredCustomerSession(): CustomerSession | null {
  const target = storage()
  if (!target) return null
  try {
    const raw = target.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isSession(parsed) ? parsed : null
  } catch {
    clearStoredCustomerSession()
    return null
  }
}

export function writeStoredCustomerSession(session: CustomerSession) {
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Session persistence is a convenience only; API authorization stays authoritative.
  }
}

export function clearStoredCustomerSession() {
  try {
    storage()?.removeItem(STORAGE_KEY)
  } catch {
    // Ignore unavailable storage.
  }
}
