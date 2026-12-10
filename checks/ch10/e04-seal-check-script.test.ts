import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { test } from 'vitest'
import { at, copyExercise, mark, root, source } from '../support/survey.ts'

const dir = 'exercises/ch10/e04-seal-check-script'

/** Run `npm run check` the way CI would, in a copy of the exercise. */
function check(files: Record<string, string> = {}) {
  const copy = copyExercise(dir, files)
  try {
    const result = spawnSync('npm', ['run', '--silent', 'check'], {
      cwd: at(copy.dir),
      encoding: 'utf8',
      timeout: 60_000,
      env: { ...process.env, PATH: `${join(root, 'node_modules/.bin')}:${process.env.PATH}` },
    })
    return { status: result.status, output: `${result.stdout}${result.stderr}`.trim() }
  } finally {
    copy.remove()
  }
}

test('10.4 npm start still runs the code', () => {
  const scripts = JSON.parse(source(dir, 'package.json')).scripts ?? {}
  mark(scripts.start === 'node src/main.ts', 'Leave the start script as it is: it is right.')
})

test('10.4 npm run check fails when there is a type error', () => {
  const planted = `const height: number = 'two thousand'\nexport { height }\n`
  const { status, output } = check({ 'src/planted.ts': planted })
  mark(status !== 0, `With a type error in src/planted.ts, npm run check still succeeds. It printed:\n${output || '(nothing)'}`)
  mark(/TS2322/.test(output), `npm run check fails, but not because of the type error. It printed:\n${output}`)
})

test('10.4 npm run check passes when there are no type errors', () => {
  const { status, output } = check()
  mark(status === 0, `npm run check fails on code with no type errors. It printed:\n${output}`)
})
