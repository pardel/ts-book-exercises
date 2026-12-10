// Helpers for the Chapter 7 checks.
//
// The other chapters' checks import your modules into the check itself.
// These do not, because Chapter 7 is about what Node's own module loader
// accepts, and the test runner's loader is more forgiving than Node's: it
// lets through a JSON import with no attribute, for one. So every check
// here starts a real `node`, as you would in a terminal.
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { at, copyExercise, root, type RunResult } from './survey.ts'

/** Run a file with Node from any folder: `cwd` is relative to the course, and defaults to the file's own folder. */
export function node(dir: string, file: string, options: { cwd?: string; args?: string[] } = {}): RunResult {
  const result = spawnSync(process.execPath, [at(dir, file), ...(options.args ?? [])], {
    cwd: options.cwd === undefined ? at(dir) : at(options.cwd),
    encoding: 'utf8',
    timeout: 20_000,
    env: { ...process.env, NODE_NO_WARNINGS: '1', NO_COLOR: '1' },
  })
  const stdout = result.stdout ?? ''
  return { stdout, stderr: result.stderr ?? '', status: result.status, lines: stdout.replace(/\n$/, '').split('\n') }
}

/**
 * Run a few lines of JavaScript as a module of their own, inside a copy of
 * the exercise, and return what they print. `files` are added to the copy
 * first, or replace what is there.
 */
export function script(dir: string, text: string, files: Record<string, string> = {}): RunResult {
  const copy = copyExercise(dir, { ...files, 'check-script.mjs': text })
  try {
    return node(copy.dir, 'check-script.mjs')
  } finally {
    copy.remove()
  }
}

/** A message from Node with its paths shortened: the course's folder, and the check's copy of the exercise, are left out. */
export function shorten(message: string): string {
  return message
    .split(`${pathToFileURL(root).href}/`)
    .join('')
    .split(`${root}/`)
    .join('')
    .replace(/\.survey\/runs\/copy-[^/\s'"]+\//g, '')
    .replace(/exercises\/ch07\/[^/\s'"]+\//g, '')
    .replace(/file:\/\/\/\S*\//g, '')
    .replace(/(['"])\/\S*\//g, '$1')
}

/** The line of Node's error output that says what went wrong, with the paths shortened. */
export function reason(stderr: string): string {
  const lines = stderr.split('\n')
  const line = lines.find((l) => /^\w*(Error|Exception)\b.*:/.test(l.trim())) ?? lines.find((l) => l.trim() !== '') ?? '(no error message)'
  return shorten(line.trim())
}
