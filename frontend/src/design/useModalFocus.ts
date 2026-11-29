import { useEffect, useLayoutEffect, useRef } from 'react'

const modalStack: HTMLElement[] = []
let scrollLocks = 0
let previousOverflow = ''
const inertOwners = new Map<Element, { count: number; previous: string | null }>()

function inertBackground(element: HTMLElement) {
  const siblings: Element[] = []
  let branch: Element = element
  while (branch.parentElement) {
    for (const sibling of branch.parentElement.children) {
      if (sibling === branch || ['SCRIPT', 'STYLE', 'LINK'].includes(sibling.tagName)) continue
      const ownership = inertOwners.get(sibling)
      if (ownership) ownership.count += 1
      else {
        inertOwners.set(sibling, { count: 1, previous: sibling.getAttribute('inert') })
        sibling.setAttribute('inert', '')
      }
      siblings.push(sibling)
    }
    if (branch.parentElement === document.body) break
    branch = branch.parentElement
  }
  return () => {
    for (const sibling of siblings) {
      const ownership = inertOwners.get(sibling)!
      if (--ownership.count > 0) continue
      if (ownership.previous === null) sibling.removeAttribute('inert')
      else sibling.setAttribute('inert', ownership.previous)
      inertOwners.delete(sibling)
    }
  }
}

const focusSelector = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex="-1"])'

function focusableElements(element: HTMLElement) {
  return [...element.querySelectorAll<HTMLElement>(focusSelector)].filter((item) =>
    !item.closest('[hidden], [inert]') && getComputedStyle(item).display !== 'none' && getComputedStyle(item).visibility !== 'hidden',
  )
}

/** Keyboard/focus ownership for existing custom modal surfaces. Native dialogs keep browser ownership. */
export function useModalFocus<T extends HTMLElement>(onClose?: () => void, active = true) {
  const container = useRef<T>(null)
  const close = useRef(onClose)
  const invoker = useRef(typeof document === 'undefined' ? null : document.activeElement)

  useLayoutEffect(() => { close.current = onClose }, [onClose])

  useEffect(() => {
    const element = container.current
    if (!active) {
      const rememberInvoker = () => { invoker.current = document.activeElement }
      rememberInvoker()
      document.addEventListener('focusin', rememberInvoker)
      return () => document.removeEventListener('focusin', rememberInvoker)
    }
    if (!element) return
    const returnTo = invoker.current
    if (scrollLocks++ === 0) {
      previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    modalStack.push(element)
    const restoreBackground = inertBackground(element)
    const ownsFocus = () => {
      const native = document.querySelector('dialog:modal')
      return modalStack.at(-1) === element && (!native || element.contains(native))
    }
    const focusFirst = () => {
      const target = element.querySelector<HTMLElement>('[autofocus], [data-rp-autofocus]') ?? focusableElements(element)[0] ?? element
      target.focus({ preventScroll: true })
    }
    if (!element.contains(document.activeElement)) focusFirst()
    const onKeyDown = (event: KeyboardEvent) => {
      if (!ownsFocus()) return
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        close.current?.()
      }
      if (event.key === 'Tab') {
        const targets = focusableElements(element)
        const first = targets[0]
        const last = targets.at(-1)
        if (!first || (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
          event.preventDefault()
          ;(event.shiftKey ? last ?? element : first ?? element).focus({ preventScroll: true })
        }
      }
    }
    const onFocus = (event: FocusEvent) => {
      if (ownsFocus() && event.target instanceof Node && !element.contains(event.target)) focusFirst()
    }
    document.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('focusin', onFocus, true)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('focusin', onFocus, true)
      const wasTop = modalStack.at(-1) === element
      const index = modalStack.indexOf(element)
      if (index >= 0) modalStack.splice(index, 1)
      restoreBackground()
      if (--scrollLocks === 0) document.body.style.overflow = previousOverflow
      if (wasTop && returnTo instanceof HTMLElement && returnTo.isConnected) returnTo.focus({ preventScroll: true })
    }
  }, [active])

  return container
}
