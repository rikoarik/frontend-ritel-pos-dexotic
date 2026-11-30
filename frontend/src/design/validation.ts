export function isValidEmail(value: string): boolean {
  const trimmed = value.trim()
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)
}

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/[\s()-]/g, '').replace(/^\+/, '')
  return /^\d{8,15}$/.test(digits)
}

export function parseIntegerInRange(raw: string, min: number): number | null {
  const trimmed = raw.trim()
  if (!/^-?\d+$/.test(trimmed)) return null
  const num = Number.parseInt(trimmed, 10)
  return Number.isSafeInteger(num) && num >= min ? num : null
}
