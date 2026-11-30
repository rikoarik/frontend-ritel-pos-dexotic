import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PageSkeleton } from './PageSkeleton'

describe('PageSkeleton', () => {
  it('renders page skeleton with screen-reader status and hidden decorative placeholders', () => {
    const { container } = render(<PageSkeleton variant="page" label="Memuat halaman…" />)
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Memuat halaman…')
    expect(status).toHaveClass('rp-sr-only')

    const root = container.querySelector('.rp-page-skeleton--page')
    expect(root).toHaveAttribute('aria-busy', 'true')
    expect(container.querySelector('.rp-skeleton-topbar')).toBeInTheDocument()
    expect(container.querySelectorAll('.rp-skeleton-block').length).toBeGreaterThanOrEqual(10)
  })

  it('renders section skeleton without duplicate shell topbar', () => {
    const { container } = render(<PageSkeleton variant="section" label="Memuat bagian…" />)
    expect(container.querySelector('.rp-page-skeleton--section')).toBeInTheDocument()
    expect(container.querySelector('.rp-skeleton-topbar')).not.toBeInTheDocument()
    expect(container.querySelectorAll('.rp-skeleton-metrics .rp-skeleton-card')).toHaveLength(3)
  })

  it('renders cart skeleton with cart-line and summary placeholders', () => {
    const { container } = render(<PageSkeleton variant="cart" label="Memuat keranjang…" />)
    expect(container.querySelector('.rp-page-skeleton--cart')).toBeInTheDocument()
    expect(container.querySelector('.rp-skeleton-topbar')).toBeInTheDocument()
    expect(container.querySelectorAll('.rp-skeleton-cart-line')).toHaveLength(2)
    expect(container.querySelector('.rp-skeleton-summary')).toBeInTheDocument()
  })
})
