import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MOTION_TOKENS, reducedMotionEnabled, sortTargetsByVisibility } from './motionTokens'

export const MOTION_CLASSES = {
  enter: 'mkt-motion-enter',
  entered: 'mkt-motion-entered',
  staged: 'mkt-motion-staged',
} as const

export type RevealKind = 'hero' | 'heading' | 'card' | 'screen' | 'footer' | 'list' | 'plate'

const ENTER = 'power2.out'
const STAGGER = 0.08

/** Generic scroll entrance for headings, cards, screens, and links. */
export function initReveal(root: HTMLElement) {
  if (reducedMotionEnabled(window)) return undefined
  gsap.registerPlugin(ScrollTrigger)
  const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
  nodes.forEach((node) => {
    node.style.opacity = '0'
    node.style.transform = 'translateY(8px)'
  })
  nodes.forEach((node) => {
    gsap.to(node, {
      opacity: 1,
      y: 0,
      duration: 0.26,
      ease: MOTION_TOKENS.enter,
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

export function initLandingMotion(root: HTMLElement) {
  if (reducedMotionEnabled(window)) return undefined
  gsap.registerPlugin(ScrollTrigger)
  const cleanups: (() => void)[] = []
  cleanups.push(initReveal(root) as unknown as () => void)
  cleanups.push(initHeroStage(root) as unknown as () => void)
  cleanups.push(initShowcaseTabs(root) as unknown as () => void)
  cleanups.push(initWorkflow(root) as unknown as () => void)
  cleanups.push(initCounters(root) as unknown as () => void)
  cleanups.push(initDarkPlates(root) as unknown as () => void)
  cleanups.push(initPhonePlates(root) as unknown as () => void)
  cleanups.push(initFooterWordmark(root) as unknown as () => void)
  return () => cleanups.forEach((cleanup) => cleanup?.())
}

/** Hero: SplitText chasses hero, then a more-constrained CI reveal for stage. */
export function initHeroStage(root: HTMLElement) {
  const hero = root.querySelector<HTMLElement>('.mkt-hero')
  const stage = root.querySelector<HTMLElement>('.mkt-hero-visual')
  const title = root.querySelector<HTMLElement>('.mkt-hero-copy h1')
  if (!hero || !stage) return undefined
  if (reducedMotionEnabled(window)) return undefined
  gsap.registerPlugin(ScrollTrigger)
  if (title) {
    gsap.set(title, { autoAlpha: 0 })
    gsap.to(title, {
      autoAlpha: 1,
      duration: 0.42,
      ease: MOTION_TOKENS.standard,
      delay: 0.12,
      onComplete: () => { title.style.visibility = ''; title.style.opacity = '1'; title.style.transform = 'none' },
    })
  }
  gsap.set(stage, { opacity: 0, y: 8 })
  const tween = gsap.to(stage, {
    opacity: 1,
    y: 0,
    duration: 0.26,
    ease: ENTER,
    delay: 0.18,
    scrollTrigger: { trigger: hero, start: 'top 92%', once: true },
    onComplete: () => stage.classList.add('mkt-revealed'),
  })
  return () => {
    tween.scrollTrigger?.kill()
    tween.kill()
    gsap.set(stage, { clearProps: 'opacity, transform' })
  }
}

/** Showcase tabs: subtle drop-in the next tab selection. */
export function initShowcaseTabs(root: HTMLElement) {
  const control = root.querySelector<HTMLElement>('.mkt-showcase-tabs')
  if (!control || reducedMotionEnabled(window)) return undefined
  const onClick = (event: MouseEvent) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('button')
    if (!target) return
    gsap.fromTo(control, { opacity: 0.35 }, { opacity: 1, duration: 0.16, ease: ENTER })
  }
  control.addEventListener('click', onClick)
  return () => control.removeEventListener('click', onClick)
}

/** Workflow: numbered stepper bar sweep (left-to-right first step, then smaller stagger). */
export function initWorkflow(root: HTMLElement) {
  const list = root.querySelector<HTMLElement>('.mkt-workflow-stages')
  if (!list || reducedMotionEnabled(window)) return undefined
  gsap.registerPlugin(ScrollTrigger)
  const items = sortTargetsByVisibility(Array.from(list.querySelectorAll<HTMLElement>('li')))
  gsap.set(items, { opacity: 0, y: 8 })
  const tween = gsap.to(items, {
    opacity: 1,
    y: 0,
    duration: 0.2,
    ease: ENTER,
    stagger: STAGGER,
    scrollTrigger: { trigger: list, start: 'top 92%', once: true },
  })
  return () => {
    tween.scrollTrigger?.kill()
    tween.kill()
    gsap.set(items, { clearProps: 'opacity, transform' })
  }
}

/** Count-up reviews for any [data-count] number node. */
export function initCounters(root: HTMLElement) {
  const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-count]'))
  if (!nodes.length || reducedMotionEnabled(window)) return undefined
  gsap.registerPlugin(ScrollTrigger)
  const cleanups: (() => void)[] = []
  nodes.forEach((node) => {
    const target = Number(node.dataset.count ?? '0')
    const formatter = new Intl.NumberFormat('id-ID')
    node.textContent = formatter.format(0)
    const state = { value: 0 }
    const tween = gsap.to(state, {
      value: target,
      duration: 0.9,
      ease: 'power2.out',
      scrollTrigger: { trigger: node, start: 'top 92%', once: true },
      onUpdate: () => { node.textContent = formatter.format(Math.round(state.value)) },
    })
    cleanups.push(() => { tween.scrollTrigger?.kill(); tween.kill() })
  })
  return () => cleanups.forEach((cleanup) => cleanup())
}

/** Dark section: the two plates rise with a small stagger. */
export function initDarkPlates(root: HTMLElement) {
  const wrap = root.querySelector<HTMLElement>('.mkt-dark-screens')
  if (!wrap || reducedMotionEnabled(window)) return undefined
  gsap.registerPlugin(ScrollTrigger)
  const plates = Array.from(wrap.querySelectorAll<HTMLElement>('.mkt-dark-screen'))
  gsap.set(plates, { opacity: 0, y: 12 })
  const tween = gsap.to(plates, {
    opacity: 1,
    y: 0,
    duration: 0.26,
    ease: ENTER,
    stagger: STAGGER,
    scrollTrigger: { trigger: wrap, start: 'top 88%', once: true },
  })
  return () => {
    tween.scrollTrigger?.kill()
    tween.kill()
    gsap.set(plates, { clearProps: 'opacity, transform' })
  }
}

/** Mobile gallery: three phones rise slightly staggered. */
export function initPhonePlates(root: HTMLElement) {
  const wrap = root.querySelector<HTMLElement>('.mkt-phone-grid')
  if (!wrap || reducedMotionEnabled(window)) return undefined
  gsap.registerPlugin(ScrollTrigger)
  const cards = Array.from(wrap.querySelectorAll<HTMLElement>('article'))
  gsap.set(cards, { opacity: 0, y: 10 })
  const tween = gsap.to(cards, {
    opacity: 1,
    y: 0,
    duration: 0.24,
    ease: ENTER,
    stagger: STAGGER,
    scrollTrigger: { trigger: wrap, start: 'top 90%', once: true },
  })
  return () => {
    tween.scrollTrigger?.kill()
    tween.kill()
    gsap.set(cards, { clearProps: 'opacity, transform' })
  }
}

/** Footer wordmark: each column link arrives with a soft stagger. */
export function initFooterWordmark(root: HTMLElement) {
  const footer = root.querySelector<HTMLElement>('.mkt-site-footer')
  if (!footer || reducedMotionEnabled(window)) return undefined
  gsap.registerPlugin(ScrollTrigger)
  const items = Array.from(footer.querySelectorAll<HTMLElement>('.mkt-footer-grid nav li'))
  if (!items.length) return undefined
  gsap.set(items, { opacity: 0, y: 6 })
  const tween = gsap.to(items, {
    opacity: 1,
    y: 0,
    duration: 0.2,
    ease: ENTER,
    stagger: 0.02,
    scrollTrigger: { trigger: footer, start: 'top 92%', once: true },
  })
  return () => {
    tween.scrollTrigger?.kill()
    tween.kill()
    gsap.set(items, { clearProps: 'opacity, transform' })
  }
}

export function useLandingMotion(ref: { current: HTMLElement | null }) {
  void ref
}
