export const MOTION_TOKENS = {
  standard: 'power3.out',
  enter: 'power2.out',
  exit: 'power2.in',
  linear: 'none',
} as const

export function reducedMotionEnabled(owner: Pick<Window, 'matchMedia'> = window) {
  return owner.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function sortTargetsByVisibility<T extends HTMLElement>(targets: readonly T[]) {
  return targets.slice().sort((a, b) => {
    const rectA = a.getBoundingClientRect()
    const rectB = b.getBoundingClientRect()
    return rectA.top - rectB.top || a.compareDocumentPosition(b) - 2
  })
}
