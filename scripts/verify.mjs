#!/usr/bin/env node
// Checks the course itself:
//
//   1. the manifest and the folders agree;
//   2. every exercise FAILS its check as shipped (so it is worth doing);
//   3. every exercise PASSES its check with the reference solution applied.
//
// It is a tool for people writing the course: it copies exercises/ as it
// is in your working folder, so run it on a fresh clone, not on one where
// you have been doing the exercises. Your files are never changed: it works
// on two copies in .verify/.
//
//   npm run verify            every chapter
//   npm run verify -- 12 13   only chapters 12 and 13
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = join(dirname(fileURLToPath(import.meta.url)), '..')
const { buildManifest } = await import('./manifest.mjs')
const manifest = JSON.parse(buildManifest())
const only = process.argv.slice(2).filter((arg) => /^\d+$/.test(arg)).map(Number)
const chosen = manifest.chapters.filter((chapter) => !only.length || only.includes(chapter.n))
const exercises = chosen.flatMap((chapter) => chapter.exercises ?? [])
const problems = []

// The committed manifest must match the chapter files.
if (readFileSync(join(repo, 'survey/manifest.json'), 'utf8') !== buildManifest()) {
  problems.push('survey/manifest.json is out of date: run npm run manifest')
}

// ---------------------------------------------------------------- manifest
const ids = new Set()
for (const ex of exercises) {
  if (ids.has(ex.id)) problems.push(`${ex.id}: the id is used twice`)
  ids.add(ex.id)
  for (const [what, path] of [
    ['exercise folder', ex.dir],
    ['check', ex.check],
    ['solution folder', ex.dir.replace(/^exercises\//, 'solutions/')],
  ]) {
    if (!existsSync(join(repo, path))) problems.push(`${ex.id}: missing ${what} ${path}`)
  }
  for (const file of ex.edit ?? []) {
    if (!existsSync(join(repo, ex.dir, file))) problems.push(`${ex.id}: missing file to edit ${ex.dir}/${file}`)
  }
  for (const file of ex.solution ?? []) {
    const path = join(ex.dir.replace(/^exercises\//, 'solutions/'), file)
    if (!existsSync(join(repo, path))) problems.push(`${ex.id}: missing solution file ${path}`)
  }
  for (const file of ex.remove ?? []) {
    if (!existsSync(join(repo, ex.dir, file))) problems.push(`${ex.id}: missing file to delete ${ex.dir}/${file}`)
  }
  if (!ex.hints?.length) problems.push(`${ex.id}: no hints`)
}
// ------------------------------------------------------------------ copies
const work = join(repo, '.verify', String(process.pid))
if (problems.length) finish()
rmSync(work, { recursive: true, force: true })

function copyCourse(name) {
  const target = join(work, name)
  mkdirSync(target, { recursive: true })
  for (const item of ['checks', 'exercises', 'vitest.config.ts', 'tsconfig.json', 'package.json']) {
    cpSync(join(repo, item), join(target, item), {
      recursive: true,
      filter: (src) => !/[\\/](dist|node_modules)([\\/]|$)/.test(src),
    })
  }
  return target
}

const unsolved = copyCourse('unsolved')

const solved = join(work, 'solved')
cpSync(unsolved, solved, { recursive: true })
cpSync(join(repo, 'solutions'), join(solved, 'exercises'), { recursive: true })
// Some solutions delete files, such as a config file merged into another.
for (const ex of exercises) {
  for (const file of ex.remove ?? []) rmSync(join(solved, ex.dir, file), { force: true })
}

// --------------------------------------------------------------- run checks
function runChecks(root) {
  const report = join(root, 'report.json')
  const filters = only.map((n) => `checks/ch${String(n).padStart(2, '0')}/`)
  spawnSync(
    process.execPath,
    [join(repo, 'node_modules/vitest/vitest.mjs'), 'run', '--root', root, `--reporter=${join(repo, 'survey/reporter.mjs')}`, ...filters],
    { cwd: repo, stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, SURVEY_REPORT: report } },
  )
  if (!existsSync(report)) {
    problems.push(`Vitest did not produce a report for ${relative(repo, root)}`)
    finish()
  }
  const { testResults: results, unpinned } = JSON.parse(readFileSync(report, 'utf8'))
  if (unpinned > 0) {
    problems.push(`${unpinned} error(s) outside any test in ${relative(repo, root)}, which Vitest could not pin on a check file`)
  }
  const byCheck = new Map()
  for (const file of results) byCheck.set(relative(root, file.name).split('\\').join('/'), file.status)
  return byCheck
}

console.log('Running every check against the unsolved exercises…')
const before = runChecks(unsolved)
console.log('Running every check against the reference solutions…')
const after = runChecks(solved)

let good = 0
for (const ex of exercises) {
  const a = before.get(ex.check)
  const b = after.get(ex.check)
  if (a === undefined || b === undefined) problems.push(`${ex.id}: ${ex.check} did not run`)
  else if (a !== 'failed') problems.push(`${ex.id}: passes before it has been solved`)
  else if (b !== 'passed') problems.push(`${ex.id}: fails with the reference solution`)
  else good++
}
const known = new Set(exercises.map((ex) => ex.check))
for (const check of after.keys()) if (!known.has(check)) problems.push(`${check} is not in the manifest`)

console.log(`${good} of ${exercises.length} exercises fail unsolved and pass solved.`)
finish()

function finish() {
  rmSync(work, { recursive: true, force: true })
  if (problems.length) {
    console.error('\nProblems:\n' + problems.map((p) => `  - ${p}`).join('\n'))
    process.exit(1)
  }
  console.log('The course checks out.')
  process.exit(0)
}
