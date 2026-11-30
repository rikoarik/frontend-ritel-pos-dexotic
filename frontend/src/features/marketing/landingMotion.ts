import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EASING, REDUCED_MOTION_QUERY, readMotionTokens } from './motionTokens'

gsap.registerPlugin(ScrollTrigger)

const REVEAL_SELECTOR = '[data-motion-unit]:not([data-motion-blank]), [data-motion-reveal], [data-motion-group] > *'

function select<T extends HTMLElement>(root: HTMLElement, selector: string) {
  return gsap.utils.toArray<T>(selector, root)
}

function inViewport(element: Element) {
  const rect = element.getBoundingClientRect()
  return rect.top < window.innerHeight * 0.9 && rect.bottom > 0
}

/** Outermost scroll triggers only; the hero has its own timeline. */
function sectionTriggers(root: HTMLElement) {
  return select<HTMLElement>(root, '[data-motion-trigger]').filter((node) => (
    !node.closest('[data-motion-hero]')
    && !node.parentElement?.closest('[data-motion-trigger]')
  ))
}

/**
 * The landing's only motion entry point. Everything is created inside
 * `gsap.matchMedia`, so a preference change or unmount reverts hidden states
 * and kills triggers. Content is visible by default; this hook is the only
 * thing that hides it, and it always shows it again.
 */
export function useMarketingMotion(rootRef: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const media = gsap.matchMedia(root)

    media.add({ reduce: REDUCED_MOTION_QUERY, motion: '(prefers-reduced-motion: no-preference)' }, (match) => {
      const tokens = readMotionTokens()
      const units = select(root, '[data-motion-hero] [data-motion-word]:not([data-motion-blank])')
      const lead = select(root, '[data-motion-hero-lead]')
      const actions = select(root, '[data-motion-hero-actions]')
      const visual = select(root, '[data-motion-hero-visual]')
      const heroTargets = [...units, ...lead, ...actions, ...visual]

      if (match.conditions?.reduce) {
        // Short fade only, no travel, so elements never teleport.
        gsap.fromTo([...units, ...lead, ...actions], { autoAlpha: 0 }, {
          autoAlpha: 1, duration: tokens.reduced, stagger: tokens.heroStagger, ease: EASING.settle,
        })
        return
      }

      gsap.set(heroTargets, { autoAlpha: 0, y: tokens.distance })
      if (units.length) {
        gsap.timeline({ defaults: { ease: EASING.enter } })
          .to(units, { autoAlpha: 1, y: 0, duration: tokens.duration * 0.75, stagger: tokens.heroStagger })
          .to(lead, { autoAlpha: 1, y: 0, duration: tokens.duration }, '-=0.18')
          .to(actions, { autoAlpha: 1, y: 0, duration: tokens.duration }, '-=0.2')
          .to(visual, { autoAlpha: 1, y: 0, duration: tokens.duration }, '-=0.24')
      } else {
        gsap.set(heroTargets, { clearProps: 'all' })
      }

      for (const section of sectionTriggers(root)) {
        const pending = Array.from(section.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)).filter((node) => !inViewport(node))
        if (!pending.length) continue
        gsap.set(pending, { autoAlpha: 0, y: tokens.distance })
        const show = () => gsap.to(pending, {
          autoAlpha: 1,
          y: 0,
          duration: tokens.duration,
          ease: EASING.enter,
          stagger: tokens.stagger,
          overwrite: 'auto',
        })
        // onLeave covers a page restored far below the section, where onEnter is skipped.
        ScrollTrigger.create({ trigger: section, start: 'top 88%', once: true, onEnter: show, onLeave: show })
      }
    })

    return () => media.revert()
  }, [rootRef])
}
