import type { CSSProperties } from 'react'

export type PageSkeletonVariant = 'page' | 'section' | 'cart'

export type PageSkeletonProps = Readonly<{
  variant?: PageSkeletonVariant
  label: string
}>

function SkeletonBar({
  width,
  height,
  radius,
  className,
}: Readonly<{
  width?: string
  height?: string
  radius?: string
  className?: string
}>) {
  const style: CSSProperties = {
    ...(width ? { inlineSize: width } : null),
    ...(height ? { blockSize: height } : null),
    ...(radius ? { borderRadius: radius } : null),
  }
  return <span className={['rp-skeleton-block', className].filter(Boolean).join(' ')} style={style} />
}

function SectionSkeletonBody() {
  return (
    <div className="rp-page-skeleton-body" aria-hidden="true">
      <div className="rp-skeleton-head">
        <div className="rp-skeleton-head-copy">
          <SkeletonBar width="112px" height="12px" />
          <SkeletonBar width="min(260px, 70vw)" height="26px" />
          <SkeletonBar width="min(340px, 85vw)" height="14px" />
        </div>
        <SkeletonBar width="124px" height="36px" radius="var(--rp-radius)" className="rp-skeleton-action" />
      </div>

      <div className="rp-skeleton-metrics">
        {[0, 1, 2].map((index) => (
          <div key={index} className="rp-skeleton-card">
            <SkeletonBar width="42%" height="12px" />
            <SkeletonBar width="68%" height="22px" />
          </div>
        ))}
      </div>

      <div className="rp-skeleton-card rp-skeleton-panel">
        <div className="rp-skeleton-toolbar">
          <SkeletonBar width="min(280px, 100%)" height="36px" radius="var(--rp-radius)" />
          <div className="rp-skeleton-chips">
            <SkeletonBar width="78px" height="30px" radius="999px" />
            <SkeletonBar width="92px" height="30px" radius="999px" />
            <SkeletonBar width="72px" height="30px" radius="999px" />
          </div>
        </div>
        <div className="rp-skeleton-rows">
          {['76%', '58%', '84%', '64%'].map((width, index) => (
            <div key={index} className="rp-skeleton-row">
              <SkeletonBar width={width} height="14px" />
              <SkeletonBar width="72px" height="14px" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function CartSkeletonBody() {
  return (
    <div className="rp-page-skeleton-body rp-page-skeleton-body--cart" aria-hidden="true">
      <SkeletonBar width="136px" height="14px" />
      <div className="rp-skeleton-cart-grid">
        <div className="rp-skeleton-rows">
          {[0, 1].map((index) => (
            <div key={index} className="rp-skeleton-card rp-skeleton-cart-line">
              <SkeletonBar width="56px" height="56px" radius="10px" className="rp-skeleton-thumb" />
              <div className="rp-skeleton-cart-copy">
                <SkeletonBar width="68%" height="16px" />
                <SkeletonBar width="44%" height="13px" />
                <SkeletonBar width="108px" height="32px" radius="8px" />
              </div>
              <SkeletonBar width="84px" height="18px" />
            </div>
          ))}
        </div>
        <div className="rp-skeleton-card rp-skeleton-summary">
          <SkeletonBar width="55%" height="16px" />
          <SkeletonBar width="100%" height="14px" />
          <SkeletonBar width="80%" height="14px" />
          <SkeletonBar width="100%" height="44px" radius="10px" />
        </div>
      </div>
    </div>
  )
}

/** Placeholder struktur halaman saat memuat chunk rute atau data awal. */
export function PageSkeleton({ variant = 'page', label }: PageSkeletonProps) {
  const showTopBar = variant === 'page' || variant === 'cart'
  return (
    <div
      className={`rp-page-skeleton rp-page-skeleton--${variant}`}
      aria-busy="true"
      aria-label={label}
    >
      <span className="rp-sr-only" role="status">{label}</span>
      {showTopBar && (
        <div className="rp-skeleton-topbar" aria-hidden="true">
          <div className="rp-skeleton-topbar-inner">
            <div className="rp-skeleton-brand">
              <SkeletonBar width="32px" height="32px" radius="8px" />
              <SkeletonBar width="148px" height="16px" />
            </div>
            <SkeletonBar width="96px" height="34px" radius="var(--rp-radius)" />
          </div>
        </div>
      )}
      {variant === 'cart' ? <CartSkeletonBody /> : <SectionSkeletonBody />}
    </div>
  )
}
