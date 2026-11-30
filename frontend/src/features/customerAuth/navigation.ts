const hasUnsafeCharacters = (value: string) => [...value].some(character => character === '\\' || character.charCodeAt(0) <= 32)

export function safeCustomerNext(value: string | null | undefined, fallback: string) {
  if (!value) return fallback
  if (!value.startsWith('/') || value.startsWith('//') || hasUnsafeCharacters(value)) return fallback
  try {
    const decoded = decodeURIComponent(value)
    if (hasUnsafeCharacters(decoded)) return fallback
    const target = new URL(value, 'https://customer.invalid')
    if (target.origin !== 'https://customer.invalid') return fallback
    if (!/^\/s\/[^/]+(?:\/|$)/.test(target.pathname) && !/^\/customer\/(?:account|orders)(?:\/|$)/.test(target.pathname)) return fallback
    return `${target.pathname}${target.search}${target.hash}`
  } catch {
    return fallback
  }
}

export function loginPath(next?: string) {
  const target = safeCustomerNext(next, '')
  return target ? `/customer/login?next=${encodeURIComponent(target)}` : '/customer/login'
}
