#!/usr/bin/env node
// The survey board: shows which exercises pass and runs their checks.
//
//   npm run survey           every exercise, surveyed or not
//   npm run next             check the first exercise that is not done yet
//   npm run check 1.2        check one exercise
//   npm run hint [1.2]       one more hint (for the next exercise if no id)
//   npm run solution 1.2     print the reference solution
//   npm run field 1.2        run an exercise's main file with Node
//
// The checks are ordinary Vitest tests in checks/. This script runs Vitest
// for you and draws the board.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = join(dirname(fileURLToPath(import.meta.url)), '..')
const { buildManifest } = await import('../scripts/manifest.mjs')
const manifest = JSON.parse(buildManifest())
const stateDir = join(repo, '.survey')
const vitestBin = join(repo, 'node_modules/vitest/vitest.mjs')

// ------------------------------------------------------------------ colour
const tty = process.stdout.isTTY && !process.env.NO_COLOR
const paint = (code) => (text) => (tty ? `\x1b[${code}m${text}\x1b[0m` : text)
const green = paint('32')
const red = paint('31')
const amber = paint('33')
const dim = paint('2')
const bold = paint('1')

const chapters = manifest.chapters.filter((chapter) => chapter.exercises?.length)
const exercises = chapters.flatMap((chapter) => chapter.exercises)

// The path to show for one of an exercise's files. A file you have renamed
// from .js to .ts, as some exercises ask, is shown under its new name.
function shown(ex, file) {
  const renamed = file.replace(/\.js$/, '.ts')
  const moved = renamed !== file && !existsSync(join(repo, ex.dir, file)) && existsSync(join(repo, ex.dir, renamed))
  return join(ex.dir, moved ? renamed : file)
}

function find(id) {
  const ex = exercises.find((e) => e.id === id)
  if (!ex) {
    console.error(`There is no exercise ${bold(id)}. They are numbered like 1.2: chapter, then exercise.`)
    process.exit(1)
  }
  return ex
}

if (!existsSync(vitestBin)) {
  console.error(`The course's tools are not installed yet. Run ${bold('npm install')} first.`)
  process.exit(1)
}

// ------------------------------------------------------------ run checks
/** Run checks quietly and return a Map of check file -> passed. */
function runQuietly(checks) {
  mkdirSync(stateDir, { recursive: true })
  const report = join(stateDir, 'report.json')
  rmSync(report, { force: true })
  // The course's own reporter, not Vitest's JSON one: see survey/reporter.mjs.
  spawnSync(process.execPath, [vitestBin, 'run', `--reporter=${join(repo, 'survey/reporter.mjs')}`, ...checks], {
    cwd: repo,
    stdio: 'ignore',
    env: { ...process.env, SURVEY_REPORT: report },
  })
  const results = new Map()
  if (!existsSync(report)) return results
  for (const file of JSON.parse(readFileSync(report, 'utf8')).testResults) {
    results.set(relative(repo, file.name).split('\\').join('/'), file.status === 'passed')
  }
  return results
}

/** Run one check where you can see Vitest's own report. Returns true if it passed. */
function runVisibly(ex) {
  console.log(dim(`Running: npx vitest run ${ex.check}\n`))
  const result = spawnSync(process.execPath, [vitestBin, 'run', ex.check], { cwd: repo, stdio: 'inherit' })
  return result.status === 0
}

// The first exercise that is not done. An exercise marked "optional" in its
// chapter file is never the next one: you ask for it by number.
function firstRed(results) {
  return exercises.find((ex) => !results.get(ex.check) && !ex.optional)
}

// ------------------------------------------------------------------ board
function board() {
  process.stdout.write(dim('Checking every exercise…'))
  const results = runQuietly([])
  process.stdout.write('\r' + ' '.repeat(30) + '\r')

  console.log(bold("\n  THE CARTOGRAPHERS' GUILD · SURVEY BOARD\n"))
  let lastPart = 0
  for (const chapter of chapters) {
    if (chapter.part !== lastPart) {
      const part = manifest.parts.find((p) => p.n === chapter.part)
      console.log(`  ${amber(`Part ${part.n}`)} ${part.title}`)
      lastPart = chapter.part
    }
    const lamps = chapter.exercises.map((ex) => (results.get(ex.check) ? green('◆') : ex.optional ? dim('◇') : red('◇'))).join(' ')
    const done = chapter.exercises.filter((ex) => results.get(ex.check)).length
    const label = `${String(chapter.n).padStart(3)}  ${chapter.title}`.padEnd(36)
    console.log(`  ${label} ${lamps}  ${dim(`${done}/${chapter.exercises.length}`)}`)
  }
  const passed = exercises.filter((ex) => results.get(ex.check)).length
  const open = exercises.filter((ex) => ex.optional && !results.get(ex.check))
  const aside = open.length ? dim(`  (${open.map((ex) => ex.id).join(', ')} ${open.length === 1 ? 'is' : 'are'} optional)`) : ''
  console.log(`\n  ${passed} of ${exercises.length} exercises surveyed.${aside}`)
  const next = firstRed(results)
  if (next) {
    console.log(`  Next: ${bold(next.id)} ${next.title}  ${dim(shown(next, next.brief ?? next.edit[0]))}`)
    console.log(`  Run ${bold('npm run next')} to check it.\n`)
  } else {
    console.log(green('  Every exercise is surveyed. The map is complete.\n'))
  }
}

// ------------------------------------------------------------------ next
function next() {
  process.stdout.write(dim('Finding the first unsurveyed exercise…'))
  const results = runQuietly([])
  process.stdout.write('\r' + ' '.repeat(40) + '\r')
  const ex = firstRed(results)
  if (!ex) {
    console.log(green('Every exercise is surveyed. ') + 'Read on in the book for the next chapter.')
    return
  }
  check(ex.id)
}

// ------------------------------------------------------------------ check
function check(id) {
  const ex = find(id)
  console.log(`${bold(ex.id)} ${ex.title}`)
  if (ex.brief) console.log(`Read: ${shown(ex, ex.brief)}`)
  console.log(`Edit: ${ex.edit.map((file) => shown(ex, file)).join(', ')}\n`)
  const passed = runVisibly(ex)
  if (passed) {
    console.log(green(`\n◆ ${ex.id} is surveyed.`) + ` ${dim('npm run next')} for the next one.`)
  } else {
    console.log(red(`\n◇ ${ex.id} is not right yet.`) + ` Read the messages above, or ${bold(`npm run hint ${ex.id}`)}.`)
    if (entry(ex)) console.log(dim(`To run it yourself: npm run field ${ex.id}`))
  }
  process.exitCode = passed ? 0 : 1
}

// ------------------------------------------------------------------ hint
function hint(id) {
  let ex
  if (id) ex = find(id)
  else {
    process.stdout.write(dim('Finding the first unsurveyed exercise…'))
    ex = firstRed(runQuietly([]))
    process.stdout.write('\r' + ' '.repeat(40) + '\r')
    if (!ex) return console.log('Every exercise is surveyed: no hints needed.')
  }
  mkdirSync(stateDir, { recursive: true })
  const file = join(stateDir, 'hints.json')
  const seen = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  const shown = Math.min((seen[ex.id] ?? 0) + 1, ex.hints.length)
  seen[ex.id] = shown
  writeFileSync(file, JSON.stringify(seen, null, 2))

  console.log(`${bold(ex.id)} ${ex.title}\n`)
  ex.hints.slice(0, shown).forEach((text, i) => console.log(`${amber(`Hint ${i + 1} of ${ex.hints.length}.`)} ${text}\n`))
  if (shown < ex.hints.length) console.log(dim(`Run the same command again for another hint.`))
  else console.log(dim(`That was the last hint. The reference solution: npm run solution ${ex.id}`))
}

// ---------------------------------------------------------------- solution
function solution(id) {
  if (!id) {
    console.error('Which exercise? For example: npm run solution 1.2')
    process.exit(1)
  }
  const ex = find(id)
  const dir = join(repo, ex.dir.replace(/^exercises\//, 'solutions/'))
  console.log(`${bold(ex.id)} ${ex.title}: reference solution`)
  console.log(dim('Your version does not have to match. If your check passes, it is right.\n'))
  const walk = (folder) =>
    readdirSync(folder).flatMap((name) => {
      const path = join(folder, name)
      return statSync(path).isDirectory() ? walk(path) : [path]
    })
  // Exercises that share a folder (an audit) list their own files, so
  // that one finding's solution does not give away the others.
  const files = ex.solution ? ex.solution.map((file) => join(dir, file)) : walk(dir)
  for (const path of files) {
    console.log(amber(`── ${relative(repo, path).replace(/^solutions\//, 'exercises/')}`))
    console.log(readFileSync(path, 'utf8'))
  }
  for (const file of ex.remove ?? []) console.log(amber(`── ${ex.dir}/${file}: delete it`))
}

// ----------------------------------------------------------------- field
/** The file `npm run field` runs: the exercise's `run` in the manifest, or main.ts / main.js. */
function entry(ex) {
  const candidates = ex.run ? [ex.run] : ['main.ts', 'main.js', 'src/main.ts', 'src/main.js']
  return candidates.find((file) => existsSync(join(repo, ex.dir, file)))
}

function field(id) {
  if (!id) {
    console.error('Which exercise? For example: npm run field 1.1')
    process.exit(1)
  }
  const ex = find(id)
  const file = entry(ex)
  if (!file) {
    console.error(`${ex.id} has nothing to run on its own. Its check is the way to try it: npm run check ${ex.id}`)
    process.exit(1)
  }
  console.log(dim(`Running: node ${file}   (in ${ex.dir})\n`))
  const result = spawnSync(process.execPath, [file, ...process.argv.slice(4)], { cwd: join(repo, ex.dir), stdio: 'inherit' })
  process.exitCode = result.status ?? 1
}

// ------------------------------------------------------------------ main
// The checks work on copies of your exercises in .survey/runs and remove
// them when they finish. A check stopped with Ctrl-C leaves its copy behind:
// clear out any that are more than an hour old.
function sweep() {
  const runs = join(stateDir, 'runs')
  if (!existsSync(runs)) return
  for (const name of readdirSync(runs)) {
    const path = join(runs, name)
    try {
      if (Date.now() - statSync(path).mtimeMs > 3_600_000) rmSync(path, { recursive: true, force: true })
    } catch {}
  }
}

const [command = 'board', arg] = process.argv.slice(2)
const commands = { board, next, check, hint, solution, field }
if (!commands[command]) {
  console.error(`Unknown command ${command}. Try: survey, next, check, hint, solution, field.`)
  process.exit(1)
}
if (command === 'check' && !arg) {
  console.error('Which exercise? For example: npm run check 1.2   (or npm run next)')
  process.exit(1)
}
sweep()
commands[command](arg)
