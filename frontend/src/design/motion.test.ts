import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const sourceRoot = resolve(import.meta.dirname, '..')
const motionCss = readFileSync(join(import.meta.dirname, 'motion.css'), 'utf8')

function cssFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? cssFiles(path) : path.endsWith('.css') ? [path] : []
  })
}

function withoutComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

const sources = () => cssFiles(sourceRoot).map((file) => ({
  file: relative(sourceRoot, file),
  css: withoutComments(readFileSync(file, 'utf8')),
}))

describe('Motion architecture and accessibility guards', () => {
  it('centralizes duration/easing values instead of adding feature-specific motion literals', () => {
    const violations: string[] = []
    for (const { file, css } of sources()) {
      if (file === 'design/motion.css') continue
      for (const declaration of css.matchAll(/\b(?:transition|animation)(?:-[\w-]+)?\s*:\s*([^;{}]+)[;{}]/g)) {
        const value = declaration[1].trim()
        if (/\b\d*\.?\d+m?s\b|\bcubic-bezier\s*\(/.test(value)) {
          violations.push(`${file}: ${declaration[0]}`)
        }
      }
      for (const declaration of css.matchAll(/--rp-motion-[\w-]+\s*:\s*([^;{}]+)[;{}]/g)) {
        const value = declaration[1].trim()
        if (/\d*\.?\d+m?s\b|\bcubic-bezier\s*\(/.test(value)) {
          violations.push(`${file}: ${declaration[0]}`)
        }
      }
    }
    expect(violations).toEqual([])
  })

  it('rejects transition-all and layout-property tweening throughout application CSS', () => {
    const violations: string[] = []
    for (const { file, css } of sources()) {
      for (const declaration of css.matchAll(/\btransition(?:-property)?\s*:\s*([^;{}]+)[;{}]/g)) {
        if (/(?:^|[\s,])(?:all|width|height|top|left|right|bottom|margin(?:-\w+)?|padding(?:-\w+)?)(?:[\s,]|$)/.test(declaration[1])) {
          violations.push(`${file}: ${declaration[0]}`)
        }
      }
    }
    expect(violations).toEqual([])
  })

  it('removes travel and scale under reduced motion while retaining state feedback', () => {
    const reduced = motionCss.slice(motionCss.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduced).toContain('--rp-motion-distance: 0px')
    expect(reduced).toContain('--rp-motion-press-scale: 1')
    for (const duration of ['fast', 'standard', 'enter', 'exit']) {
      expect(reduced).toContain(`--rp-motion-${duration}: .01ms`)
    }
    expect(motionCss).toContain('outline: var(--rp-focus)')
    expect(motionCss).toContain('opacity: var(--rp-motion-press-opacity)')
    expect(motionCss).not.toMatch(/outline\s*:\s*(?:none|0)\b/)
  })

  it('keeps default interaction durations within 120–200ms and does not animate every mount', () => {
    const defaults = motionCss.slice(0, motionCss.indexOf('@media'))
    const durations = [...defaults.matchAll(/--rp-motion-(?:fast|standard|enter|exit):\s*(\d+)ms/g)]
    expect(durations).toHaveLength(4)
    for (const [, value] of durations) {
      expect(Number(value)).toBeGreaterThanOrEqual(120)
      expect(Number(value)).toBeLessThanOrEqual(200)
    }
    expect(motionCss).not.toMatch(/(?:^|[{}])\s*\*[^{}]*\{[^}]*animation\s*:/)
    expect(motionCss).not.toContain('infinite')
  })
})
