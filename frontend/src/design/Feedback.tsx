import { useId, type ReactNode } from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, RefreshCw, X } from 'lucide-react'
import { Button } from './components'

export type FeedbackTone = 'info' | 'success' | 'warning' | 'error'

const toneIcons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
} as const

export function FormField({
  label,
  error,
  hint,
  required,
  className,
  children,
}: Readonly<{
  label: string
  error?: string
  hint?: string
  required?: boolean
  className?: string
  children: (props: Readonly<{
    id: string
    'aria-invalid'?: 'true'
    'aria-describedby'?: string
  }>) => ReactNode
}>) {
  const inputId = useId()
  const hintId = useId()
  const errorId = useId()
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className={['rp-form-field', error && 'rp-form-field--invalid', className].filter(Boolean).join(' ')}>
      <label htmlFor={inputId} className={required ? 'rp-field-required' : undefined}>
        {label}
      </label>
      {children({
        id: inputId,
        'aria-invalid': error ? 'true' : undefined,
        'aria-describedby': describedBy,
      })}
      {hint && <small id={hintId} className="rp-field-hint">{hint}</small>}
      {error && (
        <small id={errorId} role="alert" className="rp-field-error">
          <AlertCircle size={13} aria-hidden="true" />
          {error}
        </small>
      )}
    </div>
  )
}

export function Toast({
  tone = 'info',
  message,
  onDismiss,
  closeLabel,
  floating = false,
}: Readonly<{
  tone?: FeedbackTone
  message: string
  onDismiss?: () => void
  closeLabel?: string
  floating?: boolean
}>) {
  const Icon = toneIcons[tone]
  return (
    <div className={['rp-toast', `rp-toast--${tone}`, floating && 'rp-toast--floating'].filter(Boolean).join(' ')}>
      <Icon size={17} strokeWidth={1.7} aria-hidden="true" className="rp-toast-icon" />
      <span className="rp-toast-message" role={tone === 'error' ? 'alert' : 'status'}>{message}</span>
      {onDismiss && closeLabel && (
        <button type="button" className="rp-toast-close" aria-label={closeLabel} onClick={onDismiss}>
          <X size={15} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

export function ErrorState({
  title,
  description,
  actionLabel,
  onRetry,
}: Readonly<{
  title: string
  description: string
  actionLabel?: string
  onRetry?: () => void
}>) {
  return (
    <section className="rp-error-state" role="alert">
      <div className="rp-error-state-icon" aria-hidden="true">
        <AlertCircle size={22} strokeWidth={1.7} />
      </div>
      <div className="rp-error-state-copy">
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {onRetry && actionLabel && (
        <Button variant="secondary" onClick={onRetry}>
          <RefreshCw size={15} aria-hidden="true" />
          {actionLabel}
        </Button>
      )}
    </section>
  )
}
