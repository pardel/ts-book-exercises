// Helpers for Chapter 26's checks. They do by machine what a careful
// publisher does by hand: build the package, ask npm what it would ship,
// install exactly those files into a separate project, and then type-check
// and run that project.
//
//   build(dir, args)                 run tsc in a copy of an exercise, and list dist/
//   shipped(dir)                     the files `npm pack` would put in the tarball
//   consumer(packages, files)        a separate project with the packages installed
//   resolveExport(exports, subpath, conditions)
//                                    what an "exports" map gives for one import
//   exportTargets(exports)           every file an "exports" map names
//
// Nothing here writes into your exercise folder or the course's
// node_modules: every build and every consumer is a copy in .survey/runs/,
// removed when the check ends.
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative } from 'node:path'
import { at, copyExercise, mark, root, run, SurveyError, type RunResult } from './survey.ts'

const require = createRequire(import.meta.url)
const tsc = join(dirname(require.resolve('typescript/package.json')), 'bin/tsc')

export interface ToolResult {
  status: number | null
  /** Everything the tool printed. */
  output: string
}

/** Run tsc with the given arguments in a folder of the course. */
export function runTsc(dir: string, args: string[]): ToolResult {
  const result = spawnSync(process.execPath, [tsc, ...args, '--pretty', 'false'], {
    cwd: at(dir),
    encoding: 'utf8',
    timeout: 60_000,
  })
  return { status: result.status, output: `${result.stdout ?? ''}${result.stderr ?? ''}`.trim() }
}

/** Every file under a folder of the course, as paths relative to it, sorted. */
export function filesIn(dir: string): string[] {
  const top = at(dir)
  if (!existsSync(top)) return []
  const found: string[] = []
  const walk = (folder: string) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const path = join(folder, entry.name)
      if (entry.isDirectory()) walk(path)
      else found.push(relative(top, path).split('\\').join('/'))
    }
  }
  walk(top)
  return found.sort()
}

export interface Build extends ToolResult {
  /** The copy that was built, relative to the course. */
  dir: string
  /** The files tsc wrote to the copy's dist folder, such as 'index.js'. */
  dist: string[]
  /** JavaScript and declaration files tsc wrote anywhere else in the copy. */
  strays: string[]
  remove(): void
}

/**
 * Build an exercise the way `npx tsc -p tsconfig.build.json` would, in a
 * copy. A dist folder of your own is not copied, so the result is always a
 * fresh build.
 */
export function build(dir: string, args: string[] = ['-p', 'tsconfig.build.json']): Build {
  const copy = copyExercise(dir)
  try {
    const before = new Set(filesIn(copy.dir))
    const result = runTsc(copy.dir, args)
    const after = filesIn(copy.dir)
    return {
      ...result,
      dir: copy.dir,
      dist: after.filter((file) => file.startsWith('dist/')).map((file) => file.slice('dist/'.length)),
      strays: after.filter((file) => !before.has(file) && !file.startsWith('dist/') && /\.(js|d\.ts|map)$/.test(file)),
      remove: copy.remove,
    }
  } catch (error) {
    copy.remove()
    throw error
  }
}

function npm(dir: string, args: string[]) {
  const options = { cwd: at(dir), encoding: 'utf8', timeout: 60_000 } as const
  // Under `npm run`, npm says where its own program is. Otherwise, find it on the PATH.
  const cli = process.env.npm_execpath
  if (cli && /npm-cli\.c?js$/.test(cli) && existsSync(cli)) return spawnSync(process.execPath, [cli, ...args], options)
  return spawnSync('npm', args, { ...options, shell: process.platform === 'win32' })
}

/** The package.json of a package folder in the course. */
export function manifestOf(dir: string): Record<string, any> {
  const path = at(dir, 'package.json')
  mark(existsSync(path), `${dir}/package.json is missing.`)
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    throw new SurveyError(`${dir}/package.json is not valid JSON: ${(error as Error).message}`)
  }
}

/**
 * The files `npm pack` would put in the package's tarball: what a project
 * that installs the package receives. It is `npm pack --dry-run`, read by a
 * program.
 */
export function shipped(dir: string): string[] {
  manifestOf(dir)
  // No scripts of the package's own, and no look at the registry for a newer npm: the check works offline.
  const result = npm(dir, ['pack', '--dry-run', '--json', '--ignore-scripts', '--no-update-notifier'])
  mark(result.status === 0, `npm pack --dry-run could not read the package:\n${(result.stderr || result.error?.message || '').trim()}`)
  const [packed] = JSON.parse(result.stdout) as [{ files: { path: string }[] }]
  return packed.files.map((file) => file.path.split('\\').join('/')).sort()
}

export interface Consumer {
  /** The consumer project's folder, relative to the course. */
  dir: string
  /** Type-check the consumer with its own tsconfig.json. */
  check(): ToolResult
  /** Run one of the consumer's files with Node. */
  run(file: string): RunResult
  remove(): void
}

/** The tsconfig.json of a project that uses the package: strict, Node's module rules, nothing else. */
const CONSUMER_TSCONFIG = {
  compilerOptions: { target: 'es2024', module: 'nodenext', strict: true, noEmit: true, types: [] },
}

/**
 * A separate project in .survey/runs/ that has installed the given packages:
 * each package's shipped files, and only those, are copied to the consumer's
 * node_modules/<name>/, as `npm install` would leave them. `files` are the
 * consumer's own files.
 */
export function consumer(packages: string[], files: Record<string, string>): Consumer {
  const runs = at('.survey/runs')
  mkdirSync(runs, { recursive: true })
  const folder = mkdtempSync(join(runs, 'consumer-'))
  const dir = relative(root, folder).split('\\').join('/')
  const remove = () => rmSync(folder, { recursive: true, force: true })
  try {
    const all: Record<string, string> = {
      'package.json': JSON.stringify({ name: 'consumer', private: true, type: 'module' }, null, 2),
      'tsconfig.json': JSON.stringify(CONSUMER_TSCONFIG, null, 2),
      ...files,
    }
    for (const [file, text] of Object.entries(all)) {
      mkdirSync(dirname(join(folder, file)), { recursive: true })
      writeFileSync(join(folder, file), text)
    }
    for (const packageDir of packages) {
      const { name } = manifestOf(packageDir)
      mark(typeof name === 'string' && name.length > 0, 'package.json needs a "name": it is what consumers import.')
      for (const file of shipped(packageDir)) {
        const target = join(folder, 'node_modules', name, file)
        mkdirSync(dirname(target), { recursive: true })
        cpSync(at(packageDir, file), target)
      }
    }
  } catch (error) {
    remove()
    throw error
  }
  return { dir, check: () => runTsc(dir, ['-p', '.']), run: (file) => run(dir, file), remove }
}

/**
 * Node's rule for one target of an "exports" map. A string is the answer. In
 * an object, the keys are conditions, tried in the order they are written:
 * the first one that is active (or is "default") decides.
 */
export function resolveTarget(target: unknown, conditions: string[]): string | undefined {
  if (typeof target === 'string') return target
  if (Array.isArray(target)) {
    for (const item of target) {
      const found = resolveTarget(item, conditions)
      if (found !== undefined) return found
    }
    return undefined
  }
  if (target && typeof target === 'object') {
    for (const [condition, value] of Object.entries(target)) {
      if (condition !== 'default' && !conditions.includes(condition)) continue
      const found = resolveTarget(value, conditions)
      if (found !== undefined) return found
    }
  }
  return undefined
}

/**
 * What an "exports" map gives for a subpath ('.' or './units') under a set
 * of conditions, by Node's rule, with no second guesses.
 */
export function resolveExport(exportsField: unknown, subpath: string, conditions: string[]): string | undefined {
  const isMap = typeof exportsField === 'object' && exportsField !== null && !Array.isArray(exportsField)
  const hasSubpaths = isMap && Object.keys(exportsField).some((key) => key.startsWith('.'))
  if (hasSubpaths) return resolveTarget((exportsField as Record<string, unknown>)[subpath], conditions)
  return subpath === '.' ? resolveTarget(exportsField, conditions) : undefined
}

/** Every file an "exports" map names, under any subpath and any condition: './dist/index.js' and so on. */
export function exportTargets(exportsField: unknown): string[] {
  if (typeof exportsField === 'string') return [exportsField]
  if (exportsField && typeof exportsField === 'object') return Object.values(exportsField).flatMap(exportTargets)
  return []
}

/** The conditions tsc resolves an `import` with under "module": "nodenext". */
export const TSC_CONDITIONS = ['types', 'import', 'node']
/** The conditions Node resolves an `import` with. */
export const NODE_IMPORT_CONDITIONS = ['import', 'node', 'module-sync']
/** The conditions Node resolves a `require` with. */
export const NODE_REQUIRE_CONDITIONS = ['require', 'node', 'module-sync']
