import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react'
import { commonCopy } from '../../../copy'
import { PlatformIcon } from './PlatformIcon'

export type PlatformLayerKind = 'command' | 'organizations' | 'notifications' | 'account' | 'drawer'

/** Browser-owned modal focus, Escape, background inertness and focus return. */
export function PlatformLayer({
  kind,
  title,
  onClose,
  showClose = kind === 'drawer',
  anchorStyle,
  children,
}: {
  kind: PlatformLayerKind
  title: string
  onClose: () => void
  showClose?: boolean
  anchorStyle?: CSSProperties
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const dismiss = useRef(onClose)
  dismiss.current = onClose

  useEffect(() => {
    const node = dialog.current
    if (!node) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (typeof node.showModal === 'function') {
      if (!node.open) node.showModal()
    } else {
      node.setAttribute('open', '')
    }
    if (!node.contains(document.activeElement)) {
      const firstFocusable = node.querySelector<HTMLElement>(
        'input:not([disabled]), button:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      )
      ;(firstFocusable ?? node).focus({ preventScroll: true })
    }
    return () => {
      if (typeof node.close === 'function') {
        if (node.open) node.close()
      } else {
        node.removeAttribute('open')
      }
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      className={`pl-shell-layer pl-shell-layer--${kind}${kind === 'drawer' ? ' rp-drawer' : ''}`}
      style={anchorStyle}
      aria-labelledby={titleId}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation()
          event.preventDefault()
          dismiss.current()
        }
      }}
      onCancel={(event) => {
        event.preventDefault()
        dismiss.current()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss.current()
      }}
    >
      <div className="pl-shell-layer-inner">
        <h2 id={titleId} className="feature-sr">{title}</h2>
        {showClose && (
          <button
            type="button"
            className="pl-shell-layer-close"
            aria-label={commonCopy.actions.close}
            onClick={onClose}
          >
            <PlatformIcon name="close" size={16} />
          </button>
        )}
        {children}
      </div>
    </dialog>
  )
}
