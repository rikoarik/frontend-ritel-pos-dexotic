export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/** GSAP ease names, kept beside the CSS durations they belong with. */
export const EASING = {
  enter: 'power3.out',
  settle: 'power2.out',
  move: 'power2.inOut',
} as const

export type MotionTokens = Readonly<{ duration: number; stagger: number; heroStagger: number; reduced: number; distance: number }>

const FALLBACK: MotionTokens = { duration: 0.4, stagger: 0.045, heroStagger: 0.012, reduced: 0.15, distance: 14 }

export function reducedMotionEnabled(owner: Pick<Window, 'matchMedia'> = window) {
  return typeof owner.matchMedia === 'function' && owner.matchMedia(REDUCED_MOTION_QUERY).matches
}

export function parseSeconds(raw: string, fallback: number) {
  const match = /^(-?\d*\.?\d+)(ms|s)$/.exec(raw.trim())
  if (!match) return fallback
  const value = Number(match[1])
  return match[2] === 'ms' ? value / 1000 : value
}

export function parsePixels(raw: string, fallback: number) {
  const match = /^(-?\d*\.?\d+)px$/.exec(raw.trim())
  return match ? Number(match[1]) : fallback
}

/** Reads the same `--rp-motion-*` custom properties the CSS surfaces consume. */
export function readMotionTokens(scope: Element = document.documentElement): MotionTokens {
  const style = getComputedStyle(scope)
  const read = (name: string) => style.getPropertyValue(name)
  return {
    duration: parseSeconds(read('--rp-motion-reveal'), FALLBACK.duration),
    stagger: parseSeconds(read('--rp-motion-stagger'), FALLBACK.stagger),
    heroStagger: parseSeconds(read('--rp-motion-hero-stagger'), FALLBACK.heroStagger),
    reduced: parseSeconds(read('--rp-motion-reduced'), FALLBACK.reduced),
    distance: parsePixels(read('--rp-motion-reveal-distance'), FALLBACK.distance),
  }
}
