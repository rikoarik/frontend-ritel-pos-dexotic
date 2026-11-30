import { Children, isValidElement, type ComponentProps, type ReactNode } from 'react'
import { Badge } from '@astryxdesign/core/Badge'
import { Button as AstryxButton } from '@astryxdesign/core/Button'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
export { PageSkeleton } from './PageSkeleton'

function extractLabel(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(extractLabel).join('').trim()
  if (isValidElement<{ children?: ReactNode }>(node)) return extractLabel(node.props.children)
  return Children.toArray(node).map(extractLabel).join('').trim()
}

export function DesignProvider({ children }: { children: ReactNode }) {
  return <Theme theme={neutralTheme} mode="light">{children}</Theme>
}

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive'
  loading?: boolean
}

export function Button({
  children, variant = 'primary', disabled, loading, className, title, type = 'button', ...props
}: ButtonProps) {
  const extracted = extractLabel(children)
  const label = props['aria-label'] ?? extracted
  return (
    <AstryxButton
      {...props}
      type={type}
      label={label}
      variant={variant}
      size="sm"
      isDisabled={disabled}
      isLoading={loading}
      tooltip={title}
      className={['rp-button', className].filter(Boolean).join(' ')}
      data-rp-variant={variant}
    >
      <span className="rp-button-content">{children}</span>
    </AstryxButton>
  )
}

export function PageHeader({
  title, description, actions, children,
}: {
  title: string; description?: string; actions?: ReactNode; children?: ReactNode
}) {
  return (
    <header className="rp-page-header">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
      </div>
      {actions && <div className="rp-page-actions">{actions}</div>}
    </header>
  )
}

export function Panel({ className, ...props }: ComponentProps<'section'>) {
  return <section {...props} className={['rp-panel', className].filter(Boolean).join(' ')} />
}

type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info'

export function StatusBadge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <Badge
      variant={tone === 'danger' ? 'error' : tone}
      label={children}
      className={`rp-status rp-status--${tone}`}
    />
  )
}
