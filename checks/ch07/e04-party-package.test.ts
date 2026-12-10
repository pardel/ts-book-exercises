import { spawnSync } from 'node:child_process'
import { test } from 'vitest'
import { reason } from '../support/ch07.ts'
import { at, copyExercise, mark, source } from '../support/survey.ts'

const dir = 'exercises/ch07/e04-party-package'

/** package.json, parsed, or a failed check that says why it cannot be. */
function readPackage(): Record<string, any> {
  const text = source(dir, 'package.json')
  try {
    return JSON.parse(text)
  } catch (error) {
    mark(false, `package.json is not valid JSON: ${(error as Error).message}\nJSON allows no comments and no comma after the last item.`)
  }
}

/** Run `npm start` in a copy of the exercise, with whatever arguments. */
function npmStart(args: string[] = []) {
  const copy = copyExercise(dir)
  try {
    const result = spawnSync('npm', ['run', '--silent', 'start', ...(args.length ? ['--', ...args] : [])], {
      cwd: at(copy.dir),
      encoding: 'utf8',
      timeout: 60_000,
      shell: process.platform === 'win32',
    })
    return { status: result.status, stdout: (result.stdout ?? '').trim(), stderr: result.stderr ?? '' }
  } finally {
    copy.remove()
  }
}

test('7.4 npm start prints the tide report', () => {
  readPackage()
  const { status, stdout, stderr } = npmStart()
  const why = /Cannot find module/.test(stderr)
    ? '\nNode was asked to run a file that is not there. Look at the path in the start script, and at where main.js is.'
    : /Cannot use import statement outside a module/.test(stderr)
      ? '\nNode read main.js as CommonJS, where import is not allowed. package.json says which kind of module a .js file is.'
      : ''
  mark(status === 0, `npm start fails:\n  ${reason(stderr)}${why}`)
  mark(stdout === 'High water at Saltreach Head: 06:42', `npm start should print\n  High water at Saltreach Head: 06:42\nand it prints\n  ${stdout || '(nothing)'}`)
})

test('7.4 npm start passes its arguments on', () => {
  readPackage()
  const { status, stdout, stderr } = npmStart(['greymouth'])
  mark(status === 0, `npm start -- greymouth fails:\n  ${reason(stderr)}`)
  mark(stdout === 'High water at Greywater Mouth: 07:15', `npm start -- greymouth should print\n  High water at Greywater Mouth: 07:15\nand it prints\n  ${stdout || '(nothing)'}\nThe start script should be the command and nothing more: node src/main.js`)
})

test('7.4 package.json says that its .js files are ES modules', () => {
  const pkg = readPackage()
  mark(pkg.type !== undefined, 'package.json has no "type". Node then has to guess: it reads each .js file as CommonJS, fails, reads it again as an ES module, and warns. Say it: "type": "module"')
  mark(pkg.type === 'module', `"type" should be "module", and it is ${JSON.stringify(pkg.type)}.`)
})

test('7.4 each dependency is in the right list, with the right range', () => {
  const pkg = readPackage()
  const dependencies = pkg.dependencies ?? {}
  const devDependencies = pkg.devDependencies ?? {}
  mark(!('vitest' in dependencies), 'vitest is still in dependencies. Everyone who installs the package to use it would get its test tools as well: move it to devDependencies.')
  mark(devDependencies.vitest === '^5.1.2', `devDependencies should have "vitest": "^5.1.2", the range it had before. It has ${JSON.stringify(devDependencies.vitest)}.`)
  const tables = dependencies['@guild/tide-tables']
  mark(tables !== undefined, '"@guild/tide-tables" should stay in dependencies: the package needs it when it runs.')
  const hint =
    tables === '*' || tables === 'latest'
      ? ' That accepts any version, including the next major one.'
      : tables === '2.3.1'
        ? ' That accepts exactly one version, so the package never gets a bug fix. The caret is what lets later 2.x versions in.'
        : typeof tables === 'string' && tables.startsWith('~')
          ? ' A tilde accepts later patch versions only: 2.3.2, and not 2.4.0.'
          : ''
  mark(tables === '^2.3.1', `The range for "@guild/tide-tables" should be "^2.3.1": 2.3.1 or later, below 3.0.0. It is ${JSON.stringify(tables)}.${hint}`)
})
