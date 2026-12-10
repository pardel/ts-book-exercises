// Helpers for Chapter 25, where the roles are reversed: you write the
// tests, and the checks find out whether your tests would notice a bug.
//
//   runTests(dir, files)        run your tests with Vitest, in a copy of the exercise
//   testsPass(dir)              fail unless your tests pass against the code as it is
//   testsCatch(dir, mutant)     fail unless a test of yours fails for a mutant
//   typeTestsCatch(dir, mutant) the same for type tests, which tsc runs
//
// A mutant is the code under test with one thing broken on purpose: feet
// rounding down, a missing error. Your tests are run against each mutant in
// a copy of the exercise, and at least one test has to fail. A test that
// passes whatever the code does cannot warn anyone.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, sep } from 'node:path'
import { at, copyExercise, format, mark, source, typecheck, type Diagnostic } from './survey.ts'

const require = createRequire(import.meta.url)
const vitest = join(dirname(require.resolve('vitest/package.json')), 'vitest.mjs')

// The copy gets this config whatever the exercise's own says, so that your
// tests are found the same way every time, and so that Vitest does not go
// looking for the course's config, which only knows about the checks.
// Both caches are off: the copy is thrown away after one run, and anything
// Vitest kept about it in node_modules would stay there for good.
const CONFIG = `import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['**/*.test.ts'],
    exclude: ['**/node_modules/**'],
    passWithNoTests: false,
    testTimeout: 5000,
    cache: false,
    fsModuleCache: false,
  },
})
`

export interface TestResult {
  /** The test file, relative to the exercise folder. */
  file: string
  /** The describe blocks and the test's name, joined with " > ". */
  name: string
  status: string
  /** The first line of each failure. */
  failures: string[]
}

export interface TestRun {
  /** The test files Vitest found, relative to the exercise folder. */
  files: string[]
  tests: TestResult[]
  passed: TestResult[]
  failed: TestResult[]
  /** Tests that Vitest found and did not run: .skip, .todo, or left out by another test's .only. */
  skipped: TestResult[]
  /** Test files that could not be run at all (a syntax error, a bad import, no tests in the file). */
  broken: string[]
  /** Everything Vitest printed. */
  output: string
}

export interface Mutant {
  /** What is broken, as the end of the sentence "Your tests still pass when …". */
  when: string
  /** The file to break, relative to the exercise folder. */
  file: string
  /** The code to replace, exactly as it is in the exercise, and what replaces it. */
  from: string
  to: string
  /** What kind of test would notice: shown if the mutant survives. */
  hint?: string
}

/** The exercise's file with the mutant's change made to it. */
function mutated(dir: string, mutant: Mutant): Record<string, string> {
  const text = source(dir, mutant.file)
  mark(
    text.split(mutant.from).length === 2,
    `This check breaks ${mutant.file} on purpose to see whether your tests notice, and it cannot find the code it expects there:\n\n      ${mutant.from}\n\n` +
      `The exercise is to write tests, not to change ${mutant.file}. Put that file back as it was: git checkout -- ${dir}/${mutant.file}`,
  )
  return { [mutant.file]: text.replace(mutant.from, mutant.to) }
}

/**
 * Run the tests in an exercise with Vitest, the way `npx vitest run --root
 * <exercise>` does, in a copy of the exercise with `files` added or replaced.
 */
export function runTests(dir: string, files: Record<string, string> = {}): TestRun {
  const copy = copyExercise(dir, { ...files, 'vitest.config.ts': CONFIG })
  try {
    const folder = at(copy.dir)
    const report = join(folder, '.vitest-report.json')
    // This check is itself running inside Vitest. Leave its settings behind.
    const env: Record<string, string> = {}
    for (const [key, value] of Object.entries(process.env)) {
      if (value !== undefined && !/^(VITEST|TEST$)/.test(key)) env[key] = value
    }
    const result = spawnSync(
      process.execPath,
      [vitest, 'run', '--root', folder, '--config', join(folder, 'vitest.config.ts'), '--reporter=json', `--outputFile=${report}`],
      { cwd: folder, encoding: 'utf8', timeout: 45_000, env: { ...env, NO_COLOR: '1', FORCE_COLOR: '0' } },
    )
    const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim()
    const run: TestRun = { files: [], tests: [], passed: [], failed: [], skipped: [], broken: [], output }
    mark(
      !result.error && result.signal === null,
      (result.error as NodeJS.ErrnoException | undefined)?.code === 'ETIMEDOUT'
        ? `Vitest did not finish running the tests in ${dir} within 45 seconds, and was stopped. Is there a loop in a test that never ends?`
        : `Vitest stopped before it had run the tests in ${dir}: ${result.error?.message ?? `it was ended by ${result.signal}`}`,
    )
    if (!existsSync(report)) return run
    for (const file of JSON.parse(readFileSync(report, 'utf8')).testResults ?? []) {
      const name = relative(folder, file.name).split('\\').join('/')
      run.files.push(name)
      const results = file.assertionResults ?? []
      if (file.status === 'failed' && !results.some((t: any) => t.status === 'failed')) {
        run.broken.push(whyBroken(name, String(file.message ?? '').split(folder + sep).join('').split(`${folder}/`).join('')))
      }
      for (const t of results) {
        run.tests.push({
          file: name,
          name: [...(t.ancestorTitles ?? []), t.title].join(' > '),
          status: t.status,
          failures: (t.failureMessages ?? []).map(firstLine),
        })
      }
    }
    run.passed = run.tests.filter((t) => t.status === 'passed')
    run.failed = run.tests.filter((t) => t.status === 'failed')
    run.skipped = run.tests.filter((t) => t.status !== 'passed' && t.status !== 'failed')
    return run
  } finally {
    copy.remove()
  }
}

function firstLine(text: unknown): string {
  return String(text ?? '').split('\n')[0].trim()
}

/** Why Vitest could not run a test file, from the message it gave for the file. */
function whyBroken(name: string, message: string): string {
  if (/^No test (suite )?found/.test(message)) return `${name}: there are no tests in this file. A test is a call to it() or test().`
  if (/^Transform failed/.test(message)) {
    // Everything after the first line: what the parser expected, and the line it was reading.
    const detail = message.split('\n').slice(1).filter((line) => line.trim() !== '')
    return `${name} has a syntax error, so Vitest could not read it:\n\n` + detail.map((line) => `      ${line}`).join('\n')
  }
  return `${name}: ${firstLine(message) || 'Vitest could not run this file'}`
}

/** A sentence about the tests that did not run, or nothing if they all did. */
function idle(run: TestRun): string {
  const n = run.skipped.length
  if (n === 0) return ''
  return (
    `${plural(n, 'test')} of yours did not run. Vitest leaves out a test marked .skip or .todo, every test in a describe.skip, ` +
    `and every other test when one is marked .only. A test that does not run notices nothing: take the mark off.`
  )
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`
}

const baselines = new Map<string, TestRun | Error>()

/**
 * Fail unless your tests pass against the code as it is: at least
 * `atLeast` tests, none failing, and no test file that cannot be run.
 * The run is remembered, so the mutant checks do not repeat it.
 */
export function testsPass(dir: string, options: { atLeast?: number } = {}): TestRun {
  let run = baselines.get(dir)
  if (!run) {
    // A run that could not be finished is remembered as well, and not tried again for every mutant.
    try {
      run = runTests(dir)
    } catch (error) {
      run = error instanceof Error ? error : new Error(String(error))
    }
    baselines.set(dir, run)
  }
  if (run instanceof Error) throw run
  mark(run.files.length > 0, `Vitest found no test files in ${dir}. Tests go in files whose names end in .test.ts.`)
  mark(!run.broken.length, `Vitest could not run your tests:\n\n` + run.broken.map((b) => `  ${b}`).join('\n'))
  mark(
    !run.failed.length,
    `${plural(run.failed.length, 'test')} of yours ${run.failed.length === 1 ? 'fails' : 'fail'} against the code as it is, which is correct. A test has to pass on correct code before it can catch a bug:\n\n` +
      run.failed.map((t) => `  ✗ ${t.name}\n      ${t.failures[0] ?? ''}`).join('\n'),
  )
  const atLeast = options.atLeast ?? 1
  mark(
    run.passed.length >= atLeast,
    run.skipped.length > 0
      ? `${run.passed.length === 0 ? 'No test ran' : `Only ${plural(run.passed.length, 'test')} ran`}, and this exercise needs at least ${atLeast}. ${idle(run)}`
      : run.passed.length === 0
        ? `There are no tests yet in ${run.files.join(', ')}: a test is a call to it() or test().`
        : `Only ${plural(run.passed.length, 'test')} ran. This exercise needs at least ${atLeast}.`,
  )
  return run
}

/**
 * Fail unless at least one of your tests fails when the code is broken the
 * way the mutant describes. Your tests have to pass against the code as it
 * is first: a test file that cannot be run, or that has no tests in it, or
 * a test that fails anyway, does not count as noticing anything. (A file
 * that ran against the code as it is, and cannot be run against the mutant,
 * has noticed it.)
 */
export function testsCatch(dir: string, mutant: Mutant): void {
  const baseline = testsPass(dir)
  const run = runTests(dir, mutated(dir, mutant))
  mark(
    run.failed.length > 0 || run.broken.length > 0,
    `Your tests still pass when ${mutant.when}. No test of yours would notice that bug.` +
      (mutant.hint ? `\n\n${mutant.hint}` : '') +
      (baseline.skipped.length > 0 ? `\n\n${idle(baseline)}` : ''),
  )
}

/** The errors tsc reports in the test files of an exercise, and in its other files. */
function typeTestErrors(dir: string): { inTests: Diagnostic[]; elsewhere: Diagnostic[] } {
  const { diagnostics } = typecheck(dir)
  return {
    inTests: diagnostics.filter((d) => /\.test\.ts$/.test(d.file)),
    elsewhere: diagnostics.filter((d) => !/\.test\.ts$/.test(d.file)),
  }
}

const typeBaselines = new Map<string, { inTests: Diagnostic[]; elsewhere: Diagnostic[] }>()

/**
 * Fail unless tsc finds no errors in the exercise, test files included.
 * The result is remembered, so the mutant checks do not repeat it.
 */
export function typeTestsPass(dir: string): void {
  let baseline = typeBaselines.get(dir)
  if (!baseline) typeBaselines.set(dir, (baseline = typeTestErrors(dir)))
  const { inTests, elsewhere } = baseline
  mark(!elsewhere.length, `tsc finds errors outside your tests:\n\n` + elsewhere.map((d) => `  ${format(d)}`).join('\n'))
  mark(
    !inTests.length,
    `tsc finds ${plural(inTests.length, 'error')} in your tests, against types that are correct. A type test has to hold for the right types before it can catch the wrong ones:\n\n` +
      inTests.map((d) => `  ${format(d)}`).join('\n'),
  )
}

/**
 * Fail unless tsc reports an error in your test files when the types are
 * loosened the way the mutant describes. Type tests are checked by tsc, not
 * by Vitest, which erases types without reading them.
 */
export function typeTestsCatch(dir: string, mutant: Mutant): void {
  typeTestsPass(dir)
  const { diagnostics } = typecheck(dir, { files: mutated(dir, mutant) })
  // A mutant must itself compile: if it does not, the check is wrong, not you.
  const inMutant = diagnostics.filter((d) => d.file === mutant.file)
  if (inMutant.length) throw new Error(`The mutant "${mutant.when}" does not compile:\n` + inMutant.map(format).join('\n'))
  // Every other file is yours: the tests, and anything you keep beside them.
  const inTests = diagnostics.filter((d) => d.file !== mutant.file)
  mark(
    inTests.length > 0,
    `tsc still accepts your tests when ${mutant.when}. No type test of yours would notice.` + (mutant.hint ? `\n\n${mutant.hint}` : ''),
  )
}
