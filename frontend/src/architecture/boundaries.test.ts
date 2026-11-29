import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const root = resolve(import.meta.dirname, '..')
function sources(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? sources(path) : /\.(ts|tsx)$/.test(path) && !/\.test\./.test(path) ? [path] : []
  })
}
const files = sources(root)
const modules = new Set(files)
const name = (file: string) => relative(root, file)
const imports = files.flatMap(file => {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
  const edges: { from: string; to: string; runtime: boolean }[] = []
  for (const node of source.statements) {
    if (!(ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) || !node.moduleSpecifier || !ts.isStringLiteral(node.moduleSpecifier)) continue
    const specifier = node.moduleSpecifier.text
    if (!specifier.startsWith('.')) continue
    const base = resolve(dirname(file), specifier)
    const target = [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts'), join(base, 'index.tsx')].find(candidate => existsSync(candidate) && modules.has(candidate))
    if (!target) continue
    const typeOnly = ts.isImportDeclaration(node)
      ? node.importClause?.isTypeOnly || (node.importClause?.namedBindings && ts.isNamedImports(node.importClause.namedBindings) && !node.importClause.name && node.importClause.namedBindings.elements.every(element => element.isTypeOnly))
      : node.isTypeOnly || (node.exportClause && ts.isNamedExports(node.exportClause) && node.exportClause.elements.every(element => element.isTypeOnly))
    edges.push({ from: file, to: target, runtime: !typeOnly })
  }
  return edges
})

describe('frontend architecture boundaries', () => {
  it('keeps application/domain modules independent of presentation and UI copy', () => {
    expect(imports.filter(edge => name(edge.from).startsWith('application/') && /^(app|features|design|copy)\//.test(name(edge.to)) && !(name(edge.from).startsWith('application/mock/') && name(edge.to) === 'copy/apiErrors.ts') && !(name(edge.from) === 'application/mock.ts' && name(edge.to) === 'copy/apiErrors.ts')).map(edge => `${name(edge.from)} -> ${name(edge.to)}`)).toEqual([])
  })

  it('keeps shared design and copy independent of application presentation', () => {
    expect(imports.filter(edge => /^(design|copy)\//.test(name(edge.from)) && /^(app|features|application)\//.test(name(edge.to)) && edge.runtime).map(edge => `${name(edge.from)} -> ${name(edge.to)}`)).toEqual([])
  })

  it('prevents imports across feature implementation directories', () => {
    const feature = (file: string) => /^features\/([^/]+)\//.exec(name(file))?.[1]
    expect(imports.filter(edge => feature(edge.from) && feature(edge.to) && feature(edge.from) !== feature(edge.to)).map(edge => `${name(edge.from)} -> ${name(edge.to)}`)).toEqual([])
  })

  it('confines fixture seeds and mock internals to the application layer and composition root', () => {
    expect(imports.filter(edge => /^(application\/(fixtures|mock)(\/|\.))/.test(name(edge.to)) && !name(edge.from).startsWith('application/') && !(name(edge.from) === 'App.tsx' && name(edge.to) === 'application/mock.ts')).map(edge => `${name(edge.from)} -> ${name(edge.to)}`)).toEqual([])
  })

  it('centralizes user-visible API error copy instead of embedding literals', () => {
    const violations: string[] = []
    for (const file of files.filter(file => /^application\/mock(\/|\.)/.test(name(file)))) {
      const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
      function visit(node: ts.Node) {
        if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'ApiError') {
          const message = node.arguments?.[1]
          if (message && (ts.isStringLiteral(message) || ts.isTemplateExpression(message) || ts.isNoSubstitutionTemplateLiteral(message))) violations.push(`${name(file)}:${source.getLineAndCharacterOfPosition(message.getStart()).line + 1}`)
        }
        ts.forEachChild(node, visit)
      }
      visit(source)
    }
    expect(violations).toEqual([])
  })

  it('does not introduce runtime import cycles', () => {
    const graph = new Map(files.map(file => [file, imports.filter(edge => edge.from === file && edge.runtime).map(edge => edge.to)]))
    const completed = new Set<string>()
    const visiting: string[] = []
    const cycles: string[] = []
    function visit(file: string) {
      if (completed.has(file)) return
      const index = visiting.indexOf(file)
      if (index >= 0) { cycles.push([...visiting.slice(index), file].map(name).join(' -> ')); return }
      visiting.push(file)
      for (const dependency of graph.get(file) ?? []) visit(dependency)
      visiting.pop()
      completed.add(file)
    }
    for (const file of files) visit(file)
    expect(cycles).toEqual([])
  })
})
