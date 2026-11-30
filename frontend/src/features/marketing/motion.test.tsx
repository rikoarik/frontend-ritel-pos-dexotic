import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LandingPage } from './LandingPage'
import { parsePixels, parseSeconds, readMotionTokens, reducedMotionEnabled } from './motionTokens'
import { retailProductsSeed } from '../../application/fixtures/catalog'

function mockMedia(reduce: boolean) {
  vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
    matches: query.includes('reduce') ? reduce : !reduce,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }) as unknown as MediaQueryList)
}

afterEach(() => vi.restoreAllMocks())

describe('marketing motion tokens', () => {
  it('parses CSS durations and distances, falling back on malformed values', () => {
    expect(parseSeconds('400ms', 1)).toBeCloseTo(0.4)
    expect(parseSeconds('.01ms', 1)).toBeCloseTo(0.00001)
    expect(parseSeconds('0.2s', 1)).toBeCloseTo(0.2)
    expect(parseSeconds('', 0.4)).toBe(0.4)
    expect(parsePixels('14px', 1)).toBe(14)
    expect(parsePixels('0px', 1)).toBe(0)
    expect(parsePixels('large', 7)).toBe(7)
  })

  it('reads the shared --rp-motion custom properties', () => {
    document.documentElement.style.setProperty('--rp-motion-reveal', '500ms')
    document.documentElement.style.setProperty('--rp-motion-reveal-distance', '10px')
    const tokens = readMotionTokens()
    expect(tokens.duration).toBeCloseTo(0.5)
    expect(tokens.distance).toBe(10)
    document.documentElement.style.removeProperty('--rp-motion-reveal')
    document.documentElement.style.removeProperty('--rp-motion-reveal-distance')
  })

  it('reports the reduced-motion preference', () => {
    mockMedia(true)
    expect(reducedMotionEnabled()).toBe(true)
    mockMedia(false)
    expect(reducedMotionEnabled()).toBe(false)
  })
})

describe('marketing motion lifecycle', () => {
  const renderLanding = () => render(
    <MemoryRouter initialEntries={['/']}>
      <LandingPage products={retailProductsSeed} onRequestDemo={() => undefined} onOpenDemo={() => undefined} />
    </MemoryRouter>,
  )

  it('keeps the hero heading readable by assistive technology while its words animate', () => {
    mockMedia(false)
    const { container } = renderLanding()
    const heading = container.querySelector('h1')
    expect(heading?.textContent).toContain('Etalase, kasir, dan stok terhubung.')
    expect(heading?.querySelector('.mkt-sr-only')).toBeInTheDocument()
    expect(heading?.querySelectorAll('[data-motion-word]').length).toBeGreaterThan(3)
  })

  it('leaves every landing section visible once motion is reverted on unmount', () => {
    mockMedia(false)
    const { container, unmount } = renderLanding()
    const hidden = () => Array.from(container.querySelectorAll<HTMLElement>('[style*="visibility: hidden"]'))
    unmount()
    expect(hidden()).toHaveLength(0)
  })

  it('does not hide content or add travel when reduced motion is preferred', () => {
    mockMedia(true)
    const { container } = renderLanding()
    const transformed = Array.from(container.querySelectorAll<HTMLElement>('[style*="translate"]'))
    expect(transformed).toHaveLength(0)
  })
})
