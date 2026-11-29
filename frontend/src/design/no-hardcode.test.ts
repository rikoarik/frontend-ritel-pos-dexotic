import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const srcRoot = resolve(import.meta.dirname, '..')

function collectFiles(dir: string, predicate: (filePath: string) => boolean): string[] {
  const results: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath, predicate))
    } else if (predicate(fullPath)) {
      results.push(fullPath)
    }
  }
  return results.sort()
}

function stripRootTokenDeclarations(css: string): string {
  return css.replace(/:root\s*\{[\s\S]*?\}/g, (block) =>
    block
      .split('\n')
      .filter((line) => !/^\s*--rp-[a-z0-9-]+\s*:/.test(line))
      .join('\n'),
  )
}

describe('Anti-hardcode guard (colors & UI labels)', () => {
  it('forbids raw color values in CSS outside :root --rp-* tokens in design/styles.css', () => {
    const cssFiles = collectFiles(srcRoot, (file) => file.endsWith('.css'))
    const violations: string[] = []
    const hexPattern = /#[0-9a-fA-F]{3,8}\b/g
    const fnColorPattern = /\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch)\s*\(/gi
    const namedColorPattern = /:\s*(?:white|black|red|blue|green|yellow|orange|purple|gray|grey)\b/gi

    for (const file of cssFiles) {
      const rel = relative(srcRoot, file)
      const raw = readFileSync(file, 'utf8')
      const content = rel === 'design/styles.css' ? stripRootTokenDeclarations(raw) : raw

      for (const match of content.matchAll(hexPattern)) {
        violations.push(`${rel}: raw hex color "${match[0]}"`)
      }
      for (const match of content.matchAll(fnColorPattern)) {
        violations.push(`${rel}: raw color function "${match[0]}"`)
      }
      for (const match of content.matchAll(namedColorPattern)) {
        violations.push(`${rel}: named color "${match[0].trim()}"`)
      }
    }

    expect(violations).toEqual([])
  })

  it('forbids hardcoded color literals in TSX files', () => {
    const tsxFiles = collectFiles(srcRoot, (file) => file.endsWith('.tsx') && !file.endsWith('.test.tsx'))
    const violations: string[] = []
    const colorLiteralPattern = /['"`](#[0-9a-fA-F]{3,8}|(?:rgb|rgba|hsl|hsla)\([^'"`]+\))['"`]/gi

    for (const file of tsxFiles) {
      const rel = relative(srcRoot, file)
      const content = readFileSync(file, 'utf8')
      for (const match of content.matchAll(colorLiteralPattern)) {
        violations.push(`${rel}: inline color literal ${match[0]}`)
      }
    }

    expect(violations).toEqual([])
  })

  it('forbids hardcoded UI copy in screen and shell TSX components (must use src/copy/)', () => {
    const uiFiles = collectFiles(
      srcRoot,
      (file) =>
        file.endsWith('.tsx') &&
        !file.endsWith('.test.tsx') &&
        !file.includes('/copy/') &&
        !file.endsWith('/main.tsx'),
    )
    const labelAttributes = new Set([
      'title',
      'description',
      'label',
      'placeholder',
      'aria-label',
      'empty',
      'back',
      'current',
    ])
    const violations: string[] = []

    for (const file of uiFiles) {
      const rel = relative(srcRoot, file)
      const sourceText = readFileSync(file, 'utf8')
      const sourceFile = ts.createSourceFile(file, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)

      const visit = (node: ts.Node) => {
        if (ts.isJsxText(node)) {
          const text = node.getText(sourceFile).replace(/\s+/g, ' ').trim()
          // Allow purely structural prefixes/punctuation like "›", "·", "/s/"
          if (text && !/^\/s\/$/.test(text) && /[A-Za-zÀ-ÿ]{2,}/.test(text)) {
            const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile))
            violations.push(`${rel}:${line + 1}: hardcoded JSX text "${text}"`)
          }
        }

        if (ts.isJsxAttribute(node) && node.initializer && ts.isStringLiteral(node.initializer)) {
          const attrName = node.name.getText(sourceFile)
          const value = node.initializer.text.trim()
          const parentTag = ts.isJsxOpeningLikeElement(node.parent.parent)
            ? node.parent.parent.tagName.getText(sourceFile)
            : ''
          const isRouteCurrent = attrName === 'current' && parentTag === 'SectionNav'
          if (!isRouteCurrent && labelAttributes.has(attrName) && /[A-Za-zÀ-ÿ]{2,}/.test(value)) {
            const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile))
            violations.push(`${rel}:${line + 1}: hardcoded ${attrName}="${value}"`)
          }
        }

        ts.forEachChild(node, visit)
      }

      visit(sourceFile)
    }

    expect(violations).toEqual([])
  })
})
