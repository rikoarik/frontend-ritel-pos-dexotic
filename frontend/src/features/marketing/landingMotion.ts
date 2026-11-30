import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const easings = {
  standard: 'power3.out',
  enter: 'power2.out',
  exit: 'power2.in',
} as const

export function initLandingMotion(root: HTMLElement) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced || typeof IntersectionObserver === 'undefined') return undefined
  gsap.registerPlugin(ScrollTrigger)
  const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
  nodes.forEach((node) => {
    node.style.opacity = '0'
    node.style.transform = 'translateY(8px)'
    gsap.to(node, {
      opacity: 1,
      y: 0,
      duration: 0.26,
      ease: easings.enter,
      scrollTrigger: { trigger: node, start: 'top 86%', once: true },
      onStart: () => node.classList.add('mkt-revealed'),
    })
  })
  return () => {
    ScrollTrigger.getAll().forEach((trigger) => {
      if (trigger.trigger && root.contains(trigger.trigger)) trigger.kill()
    })
    gsap.killTweensOf(nodes)
  }
}

export { easings }
