import { existsSync } from 'node:fs'
import { test } from 'vitest'
import { node, reason, script, shorten } from '../support/ch07.ts'
import { at, code, mark } from '../support/survey.ts'

const dir = 'exercises/ch07/e01-split-the-notes'

const FILES = ['lib/geo.js', 'lib/format.js', 'lib/index.js']

function filesExist() {
  for (const file of FILES) {
    mark(existsSync(at(dir, file)), `${file} is missing. Create it in ${dir}.`)
  }
}

/** Ask real Node what each module exports, and try the functions through the front door. */
const INSPECT = `
const out = {}
for (const file of ['geo', 'format', 'index']) {
  try {
    const module = await import('./lib/' + file + '.js')
    out[file] = Object.fromEntries(Object.entries(module).map(([name, value]) => [name, typeof value]))
  } catch (error) {
    out[file] = { '!': error.name + ': ' + error.message }
  }
}
try {
  const geo = await import('./lib/geo.js')
  const format = await import('./lib/format.js')
  const index = await import('./lib/index.js')
  out.same = ['toFeet', 'distance'].every((name) => index[name] === geo[name]) && ['describe', 'leg'].every((name) => index[name] === format[name])
  out.feet = index.FEET_PER_METRE
  out.toFeet = index.toFeet(2914)
  out.distance = index.distance({ east: 1, north: 1 }, { east: 4, north: 5 })
  out.describe = index.describe({ name: 'Lake Sedge', kind: 'lake', elevation: 312 })
  out.leg = index.leg({ name: 'Tamsin', east: 40.1, north: 52.2 }, { name: 'Lake Sedge', east: 52.7, north: 44.9 })
} catch (error) {
  out.failed = error.name + ': ' + error.message
}
console.log(JSON.stringify(out))
`

/** Node's message, shortened, with a word on the commonest reason for a module that cannot be found. */
function explain(message: string): string {
  const notFound = /Cannot find (module|package)|ERR_MODULE_NOT_FOUND|ERR_UNSUPPORTED_DIR_IMPORT/.test(message)
  return `${shorten(message)}${notFound ? "\nIn Node an import names a file in full, with its ./ and its .js: './geo.js', and './lib/index.js' from main.js." : ''}`
}

function inspect(): Record<string, any> {
  filesExist()
  const { stdout, stderr } = script(dir, INSPECT)
  mark(stdout.trim().startsWith('{'), `Node could not load the library:\n  ${explain(reason(stderr))}`)
  return JSON.parse(stdout)
}

function exportsOf(found: Record<string, any>, file: string): Record<string, string> {
  const exports = found[file]
  if ('!' in exports) mark(false, `Node could not load lib/${file}.js:\n  ${explain(exports['!'])}`)
  mark(!('default' in exports), `lib/${file}.js has a default export. The Guild exports by name: export function …, export const …`)
  return exports
}

test('7.1 lib/geo.js exports the measurements, by name', () => {
  const geo = exportsOf(inspect(), 'geo')
  mark(geo.FEET_PER_METRE === 'number', `lib/geo.js should export the constant FEET_PER_METRE. It exports: ${Object.keys(geo).join(', ') || 'nothing'}`)
  for (const name of ['toFeet', 'distance']) {
    mark(geo[name] === 'function', `lib/geo.js should export the function ${name}. It exports: ${Object.keys(geo).join(', ') || 'nothing'}`)
  }
  for (const name of ['describe', 'leg']) {
    mark(!(name in geo), `lib/geo.js exports ${name}, which is formatting. It belongs in lib/format.js, and nowhere else.`)
  }
})

test('7.1 lib/format.js exports the text, by name', () => {
  const format = exportsOf(inspect(), 'format')
  for (const name of ['describe', 'leg']) {
    mark(format[name] === 'function', `lib/format.js should export the function ${name}. It exports: ${Object.keys(format).join(', ') || 'nothing'}`)
  }
})

test('7.1 lib/index.js re-exports everything from both', () => {
  const found = inspect()
  const index = exportsOf(found, 'index')
  for (const name of ['FEET_PER_METRE', 'toFeet', 'distance', 'describe', 'leg']) {
    mark(name in index, `lib/index.js should re-export ${name}. It exports: ${Object.keys(index).join(', ') || 'nothing'}. export * from './geo.js' re-exports everything a module exports by name.`)
  }
  if (found.failed) mark(false, `The library loads, but using it failed:\n  ${explain(found.failed)}`)
  mark(found.same === true, 'lib/index.js should re-export the functions from geo.js and format.js, and it exports different functions with the same names. A front door has no code of its own: export * from …, or export { toFeet } from ….')
})

test('7.1 the library still measures and describes', () => {
  const found = inspect()
  if (found.failed) mark(false, `Using the library through lib/index.js failed:\n  ${explain(found.failed)}`)
  mark(found.feet === 3.28084, `FEET_PER_METRE should be 3.28084, and it is ${found.feet}.`)
  mark(found.toFeet === 9560, `toFeet(2914) should be 9560, and it is ${found.toFeet}.`)
  mark(found.distance === 5, `distance({ east: 1, north: 1 }, { east: 4, north: 5 }) should be 5, and it is ${found.distance}.`)
  mark(found.describe === 'Lake Sedge (lake, 312 m, 1024 ft)', `describe should return "Lake Sedge (lake, 312 m, 1024 ft)" for Lake Sedge, and it returns ${JSON.stringify(found.describe)}.`)
  mark(found.leg === 'Tamsin to Lake Sedge: 14.6 km', `leg should return "Tamsin to Lake Sedge: 14.6 km", and it returns ${JSON.stringify(found.leg)}.`)
})

test('7.1 main.js prints what it printed before', () => {
  const { lines, stderr, status } = node(dir, 'main.js')
  mark(status === 0, `main.js stopped with an error:\n  ${explain(reason(stderr))}`)
  const want = ['Mount Corrin (peak, 2914 m, 9560 ft)', 'Wenlow Pass (pass, 1873 m, 6145 ft)', 'Wenlow Pass to Mount Corrin: 5.5 km']
  mark(lines.length === 3, `main.js should print 3 lines, and it prints ${lines.length}:\n${lines.join('\n')}`)
  want.forEach((line, i) => {
    mark(lines[i] === line, `Line ${i + 1} from main.js should be\n  ${line}\nand it is\n  ${lines[i]}`)
  })
})

test('7.1 nothing is defined twice: main.js and format.js use geo.js', () => {
  filesExist()
  const text = code(dir, 'main.js')
  mark(/from\s+['"]\.\/lib\/index\.js['"]/.test(text), "main.js should import what it needs from the library's front door: import { … } from './lib/index.js'")
  mark(!/from\s+['"]\.\/lib\/(geo|format)\.js['"]/.test(text), "main.js imports from a file behind the front door. Everything it needs comes from './lib/index.js'.")

  // Change the measurements in a copy, and see whether the printing follows.
  const changed = 'export const FEET_PER_METRE = 1\nexport function toFeet(metres) {\n  return metres\n}\nexport function distance() {\n  return 0\n}\n'
  const { lines, stderr } = script(dir, "await import('./main.js')", { 'lib/geo.js': changed })
  mark(lines.length === 3, `With a different lib/geo.js, main.js stopped:\n  ${explain(reason(stderr))}`)
  mark(
    lines[0] === 'Mount Corrin (peak, 2914 m, 2914 ft)',
    `When toFeet in lib/geo.js is changed to return its argument, main.js should print "Mount Corrin (peak, 2914 m, 2914 ft)". It prints "${lines[0]}". Something still has a toFeet of its own: main.js should define no functions, and lib/format.js should import toFeet from './geo.js'.`,
  )
  mark(
    lines[2] === 'Wenlow Pass to Mount Corrin: 0.0 km',
    `When distance in lib/geo.js is changed to return 0, main.js should print "Wenlow Pass to Mount Corrin: 0.0 km". It prints "${lines[2]}". Something still has a distance of its own: lib/format.js should import it from './geo.js'.`,
  )
})
