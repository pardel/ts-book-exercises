// The helpers every check uses. They are written to be read: if a check
// fails and you want to know exactly what it tried, the answer is here.
//
//   mark(condition, message)        fail with a plain-English message
//   load(dir, file)                 import an exercise's module
//   run(dir, file, options)         run a file with Node and capture its output
//   typecheck(dir, options)         run tsc on a copy of an exercise
//   compiles(dir, options)          fail unless tsc finds no errors
//   probe(dir, files, options)      add probe files to a copy, and fail unless
//                                   every probe line behaves as its comment says
//   source(dir, file), code(...)    read a file, with or without its comments
//   copyExercise(dir, files)        a copy of an exercise with some files changed
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire, stripTypeScriptTypes } from 'node:module'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

/** The course folder: the one with package.json, exercises/ and checks/. */
export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

const require = createRequire(import.meta.url)
const tsc = join(dirname(require.resolve('typescript/package.json')), 'bin/tsc')

/** A failed check, with a message and no diff. */
export class SurveyError extends Error {
  override name = 'SurveyError'
}

/** Fail the check with `message` unless `condition` is true. */
export function mark(condition: unknown, message: string): asserts condition {
  if (condition) return
  const error = new SurveyError(message)
  // Point at the check that failed, not at this function.
  Error.captureStackTrace(error, mark)
  throw error
}

/** The absolute path of a file or folder in the course. */
export function at(...path: string[]): string {
  return join(root, ...path)
}

// ------------------------------------------------------------------ files

/** A file's text. */
export function source(dir: string, file: string): string {
  const path = at(dir, file)
  mark(existsSync(path), `${dir}/${file} is missing.`)
  return readFileSync(path, 'utf8')
}

/** A file's text without its comments, for checks that look at the code itself. */
export function code(dir: string, file: string): string {
  return stripComments(source(dir, file))
}

/** Remove // and /* *\/ comments, leaving strings and template literals alone. */
export function stripComments(text: string): string {
  let out = ''
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    const next = text[i + 1]
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1
      while (j < text.length && text[j] !== c) j += text[j] === '\\' ? 2 : 1
      out += text.slice(i, j + 1)
      i = j
    } else if (c === '/' && next === '/') {
      while (i < text.length && text[i] !== '\n') i++
      out += '\n'
    } else if (c === '/' && next === '*') {
      const end = text.indexOf('*/', i + 2)
      const comment = text.slice(i, end === -1 ? text.length : end + 2)
      out += comment.replace(/[^\n]/g, '')
      i = end === -1 ? text.length : end + 1
    } else out += c
  }
  return out
}

/**
 * A copy of an exercise in .survey/runs/, with some files added or replaced,
 * for checks that try your code against a change you have not made (a new
 * landmark in the archive, a mutant). Returns the copy's folder, relative to
 * the course, for run() and load(). Remove it with `copy.remove()`.
 */
export function copyExercise(dir: string, files: Record<string, string> = {}): { dir: string; remove(): void } {
  const runs = at('.survey/runs')
  mkdirSync(runs, { recursive: true })
  const copy = mkdtempSync(join(runs, 'copy-'))
  cpSync(at(dir), copy, { recursive: true, filter: (src) => !/[\\/](node_modules|dist)([\\/]|$)/.test(src) })
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(copy, file)), { recursive: true })
    writeFileSync(join(copy, file), text)
  }
  return { dir: relative(root, copy).split('\\').join('/'), remove: () => rmSync(copy, { recursive: true, force: true }) }
}

// ------------------------------------------------------------- run code

/**
 * Import a module from an exercise. A module that throws while it loads
 * fails the check with the error it threw. (Each check file runs in a
 * process of its own, so modules are fresh for every check.)
 */
export async function load<T = Record<string, any>>(dir: string, file: string): Promise<T> {
  const path = at(dir, file)
  mark(existsSync(path), `${dir}/${file} is missing.`)
  try {
    return (await import(pathToFileURL(path).href)) as T
  } catch (error) {
    const syntax = syntaxProblem(path, dir)
    if (syntax) throw new SurveyError(`${dir}/${file} could not be read as ${/ts$/.test(file) ? 'TypeScript' : 'JavaScript'}:\n\n${syntax}`)
    throw new SurveyError(`${dir}/${file} could not be loaded. It threw: ${describe(error)}`)
  }
}

/**
 * Why a file cannot be parsed, in Node's words, or null if it parses. The
 * checks import your modules through Vitest, whose own message for a syntax
 * error does not say where the error is.
 */
function syntaxProblem(path: string, dir: string): string | null {
  if (/\.[cm]?ts$/.test(path)) {
    try {
      stripTypeScriptTypes(readFileSync(path, 'utf8'))
      return null
    } catch (error) {
      if ((error as { code?: string }).code !== 'ERR_INVALID_TYPESCRIPT_SYNTAX') return null
      const where = dir.startsWith('exercises/') ? `\n\nTo see the line, run: npx tsc -p ${dir}` : ''
      return `SyntaxError: ${(error as Error).message}${where}`
    }
  }
  const result = spawnSync(process.execPath, ['--check', path], { encoding: 'utf8', env: { ...process.env, NODE_NO_WARNINGS: '1' } })
  if (result.status === 0) return null
  const lines = result.stderr.split('\n')
  const last = lines.findIndex((line) => /^\w*Error\b/.test(line))
  if (last === -1) return null
  return lines.slice(0, last + 1).join('\n').replace(path, relative(root, path))
}

/** A function exported by a module, or a failed check that names it. */
export function exported<F = (...args: any[]) => any>(module: Record<string, unknown>, name: string, file: string): F {
  mark(name in module, `${file} does not export ${name}.`)
  mark(typeof module[name] === 'function', `${name} in ${file} should be a function, and it is ${typeof module[name]}.`)
  return module[name] as F
}

export interface RunResult {
  stdout: string
  stderr: string
  status: number | null
  /** stdout split into lines, without the empty line at the end. */
  lines: string[]
}

/** Run a file with Node, in the exercise's folder, the way `npm run field` does. */
export function run(dir: string, file: string, options: { args?: string[]; input?: string; env?: Record<string, string> } = {}): RunResult {
  mark(existsSync(at(dir, file)), `${dir}/${file} is missing.`)
  const result = spawnSync(process.execPath, [file, ...(options.args ?? [])], {
    cwd: at(dir),
    input: options.input ?? '',
    encoding: 'utf8',
    timeout: 20_000,
    env: { ...process.env, NODE_NO_WARNINGS: '1', NO_COLOR: '1', ...options.env },
  })
  const stdout = result.stdout ?? ''
  return { stdout, stderr: result.stderr ?? '', status: result.status, lines: stdout.replace(/\n$/, '').split('\n') }
}

export function describe(error: unknown): string {
  if (error instanceof Error) return `${error.name}: ${error.message}`
  return String(error)
}

// ------------------------------------------------------------ type check

export interface Diagnostic {
  /** The file, relative to the exercise folder. */
  file: string
  line: number
  column: number
  /** The TS error number, such as 2322. */
  code: number
  message: string
  /** The text of the line the error is on. */
  text: string
}

export interface TypecheckOptions {
  /** Extra files to add to the copy, such as probes. Paths are relative to the exercise folder. */
  files?: Record<string, string>
  /** Compiler options to set on top of the exercise's tsconfig.json. */
  compilerOptions?: Record<string, unknown>
}

export interface TypecheckResult {
  diagnostics: Diagnostic[]
  /** tsc's own output, for messages. */
  output: string
}

/** The tsconfig.json an exercise gets if it has none of its own. */
export const DEFAULT_TSCONFIG = {
  compilerOptions: {
    target: 'es2024',
    module: 'nodenext',
    types: ['node'],
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    allowImportingTsExtensions: true,
    verbatimModuleSyntax: true,
    erasableSyntaxOnly: true,
  },
}

/** Read a tsconfig.json, which may have comments and trailing commas. */
export function readConfig(path: string): Record<string, any> {
  const text = stripComments(readFileSync(path, 'utf8')).replace(/,(\s*[}\]])/g, '$1')
  return JSON.parse(text)
}

/**
 * Run tsc on a copy of an exercise, with extra files if given, and return
 * what it found. Your folder is never changed: the copy is made in
 * .survey/runs/ and removed afterwards.
 */
export function typecheck(dir: string, options: TypecheckOptions = {}): TypecheckResult {
  const from = at(dir)
  mark(existsSync(from), `${dir} is missing.`)
  const runs = at('.survey/runs')
  mkdirSync(runs, { recursive: true })
  const copy = mkdtempSync(join(runs, 'tsc-'))
  try {
    cpSync(from, copy, { recursive: true, filter: (src) => !/[\\/](node_modules|dist)([\\/]|$)/.test(src) })
    for (const [file, text] of Object.entries(options.files ?? {})) {
      mkdirSync(dirname(join(copy, file)), { recursive: true })
      writeFileSync(join(copy, file), text)
    }
    const configPath = join(copy, 'tsconfig.json')
    const config: Record<string, any> = existsSync(configPath) ? readConfig(configPath) : structuredClone(DEFAULT_TSCONFIG)
    // A tsconfig that lists its files ("include" or "files") would leave the
    // added ones out, and tsc would then say nothing about them: a probe
    // would pass whatever it held. Put them on whichever list there is.
    const added = Object.keys(options.files ?? {}).filter((file) => /\.[cm]?[jt]sx?$/.test(file))
    const list = Array.isArray(config.include) ? 'include' : Array.isArray(config.files) ? 'files' : null
    if (list && added.length > 0) config[list] = [...config[list], ...added]
    if (options.compilerOptions || !existsSync(configPath) || (list && added.length > 0)) {
      config.compilerOptions = { ...config.compilerOptions, ...options.compilerOptions }
      writeFileSync(configPath, JSON.stringify(config, null, 2))
    }
    const result = spawnSync(process.execPath, [tsc, '-p', copy, '--noEmit', '--pretty', 'false'], {
      cwd: copy,
      encoding: 'utf8',
      timeout: 60_000,
    })
    const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim()
    const diagnostics: Diagnostic[] = []
    for (const line of output.split('\n')) {
      const global = /^error TS(\d+): (.*)$/.exec(line.trim())
      if (global) {
        diagnostics.push({ file: 'tsconfig.json', line: 0, column: 0, code: Number(global[1]), message: global[2], text: '' })
        continue
      }
      const m = /^(.+?)\((\d+),(\d+)\): error TS(\d+): (.*)$/.exec(line.trim())
      if (!m) continue
      const file = relative(copy, resolve(copy, m[1])).split('\\').join('/')
      const lineNo = Number(m[2])
      let text = ''
      try {
        text = readFileSync(join(copy, file), 'utf8').split('\n')[lineNo - 1]?.trim() ?? ''
      } catch {}
      diagnostics.push({ file, line: lineNo, column: Number(m[3]), code: Number(m[4]), message: m[5], text })
    }
    if (result.status !== 0 && !diagnostics.length) {
      throw new SurveyError(`tsc could not check ${dir}:\n${output || result.error?.message}`)
    }
    return { diagnostics, output }
  } finally {
    rmSync(copy, { recursive: true, force: true })
  }
}

/** Format one diagnostic the way tsc does, but shorter. */
export function format(d: Diagnostic): string {
  return `${d.file}:${d.line}  ${d.message} (TS${d.code})${d.text ? `\n      ${d.text}` : ''}`
}

/** Fail unless tsc finds no errors in the exercise. */
export function compiles(dir: string, options: TypecheckOptions = {}): TypecheckResult {
  const result = typecheck(dir, options)
  const own = result.diagnostics
  mark(
    !own.length,
    `tsc finds ${own.length === 1 ? 'an error' : `${own.length} errors`} in ${dir}:\n\n` + own.map((d) => `  ${format(d)}`).join('\n'),
  )
  return result
}

/**
 * Added to the end of every probe file, so that probes can say
 * `type _ = Expect<Equal<A, B>>`. It goes at the end so that line numbers
 * in messages match the probe as written.
 */
const PROBE_TOOLS = `

// --- probe tools ---
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false
type Expect<T extends true> = T
export type { Equal as __Equal, Expect as __Expect }
`

/**
 * Check how the exercise's types behave from the outside. Each probe file is
 * TypeScript that uses the exercise's code. Every line must compile, except
 * lines straight after a comment like
 *
 *     // @ts-expect-error feet are not metres
 *
 * which must be rejected. `type _ = Expect<Equal<A, B>>` asserts that two
 * types are the same. The check fails with one message per line that does
 * not behave as its probe says.
 */
export function probe(dir: string, probes: Record<string, string>, options: TypecheckOptions = {}): TypecheckResult {
  const files: Record<string, string> = { ...options.files }
  for (const [file, text] of Object.entries(probes)) files[file] = text + PROBE_TOOLS
  const result = typecheck(dir, {
    ...options,
    files,
    compilerOptions: { noUnusedLocals: false, noUnusedParameters: false, ...options.compilerOptions },
  })
  const problems: string[] = []
  for (const d of result.diagnostics) {
    if (d.file in probes) {
      const lines = probes[d.file].split('\n')
      if (d.code === 2578) {
        // An unused @ts-expect-error: the next line should have been rejected.
        const reason = (lines[d.line - 1] ?? '').replace(/^.*@ts-expect-error\s*/, '').trim()
        const next = (lines[d.line] ?? '').trim()
        problems.push(`This should be a type error, and tsc accepts it${reason ? ` (${reason})` : ''}:\n      ${next}`)
      } else if (/Type 'false' does not satisfy the constraint 'true'/.test(d.message)) {
        problems.push(`These types should be the same, and they are not:\n      ${d.text}`)
      } else {
        problems.push(`This should compile, and tsc says: ${d.message} (TS${d.code})\n      ${d.text}`)
      }
    } else {
      problems.push(`tsc finds an error in your code: ${format(d)}`)
    }
  }
  mark(!problems.length, `Probing the types in ${dir}:\n\n` + problems.map((p) => `  - ${p}`).join('\n\n'))
  return result
}
