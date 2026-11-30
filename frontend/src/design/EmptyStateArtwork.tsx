type EmptyStateArtworkProps = Readonly<{
  kind: 'cart' | 'search' | 'orders' | 'support'
  compact?: boolean
}>

export function EmptyStateArtwork({ kind, compact = false }: EmptyStateArtworkProps) {
  return <span className={`rp-empty-art${compact ? ' rp-empty-art--compact' : ''}`} data-kind={kind} aria-hidden="true" />
}
