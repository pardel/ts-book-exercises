import { rmSync, writeFileSync } from 'node:fs'
import { afterAll, beforeAll, test } from 'vitest'
import { build, type Build } from '../support/ch26.ts'
import { at, compiles, mark, readConfig, run } from '../support/survey.ts'

const dir = 'exercises/ch26/e01-build-config'
const modules = ['index', 'geo', 'units']

// One build, in a copy of the exercise, shared by the tests below.
let built: Build
beforeAll(() => {
  built = build(dir)
})
afterAll(() => built?.remove())

test('26.1 tsconfig.json still checks everything and writes nothing', () => {
  const options = readConfig(at(dir, 'tsconfig.json')).compilerOptions ?? {}
  mark(options.noEmit === true, 'tsconfig.json should keep "noEmit": true. The options that emit belong in tsconfig.build.json.')
  compiles(dir)
})

test('26.1 tsc -p tsconfig.build.json finishes without errors', () => {
  mark(built.status === 0, `tsc -p tsconfig.build.json reports:\n\n${built.output}`)
})

test('26.1 the JavaScript is in dist, and not in dist/src', () => {
  const stray = built.strays.find((file) => file.endsWith('.js'))
  mark(!stray, `tsc wrote ${stray}, which is not in dist. Send the output to dist with outDir.`)
  mark(
    built.dist.length > 0,
    'The build wrote nothing. tsconfig.build.json inherits "noEmit": true from tsconfig.json: switch it off here, and send the output to dist with outDir.',
  )
  const nested = built.dist.find((file) => file.startsWith('src/'))
  mark(!nested, `The build wrote dist/${nested}. Set rootDir to src, so that src/index.ts becomes dist/index.js.`)
  for (const name of modules) {
    mark(built.dist.includes(`${name}.js`), `dist/${name}.js is missing. dist has: ${built.dist.join(', ')}`)
  }
})

test('26.1 every module has a declaration file and two maps', () => {
  // Wherever in dist the build put them: the test above is the one about folders.
  const has = (file: string) => built.dist.some((found) => found === file || found.endsWith(`/${file}`))
  mark(built.dist.length > 0, 'The build wrote nothing yet.')
  for (const name of modules) {
    mark(has(`${name}.d.ts`), `There is no ${name}.d.ts in dist. Without "declaration", consumers get JavaScript and no types.`)
    mark(has(`${name}.d.ts.map`), `There is no ${name}.d.ts.map in dist: that is "declarationMap".`)
    mark(has(`${name}.js.map`), `There is no ${name}.js.map in dist: that is "sourceMap".`)
  }
})

test('26.1 the tests are not in dist', () => {
  const tests = built.dist.filter((file) => file.includes('.test.'))
  mark(!tests.length, `dist contains ${tests.join(', ')}. Tests are not shipped: exclude src/**/*.test.ts in tsconfig.build.json.`)
})

test('26.1 the built JavaScript runs without the source', () => {
  mark(built.dist.includes('index.js'), 'There is no dist/index.js to run yet.')
  // A consumer receives dist and not src, so take src away from the copy first.
  rmSync(at(built.dir, 'src'), { recursive: true, force: true })
  writeFileSync(
    at(built.dir, 'try.mjs'),
    `import { distance, feet } from './dist/index.js'
console.log(distance({ east: 12, north: 48.5 }, { east: 86.2, north: 61 }).toFixed(1), feet(2914))
`,
  )
  const { stdout, stderr, status } = run(built.dir, 'try.mjs')
  const missing = /Cannot find module '([^']*\.ts)'/.exec(stderr)
  mark(
    !missing,
    `The JavaScript in dist still imports a .ts file, and dist has none:\n\n  Cannot find module '${missing?.[1].replace(/^.*[\\/]dist[\\/]/, 'dist/')}'\n\nrewriteRelativeImportExtensions makes tsc write './geo.js' in the JavaScript it emits.`,
  )
  mark(status === 0, `Importing dist/index.js with Node failed:\n${stderr}`)
  mark(stdout.trim() === '75.2 9560', `dist/index.js should give 75.2 km and 9560 ft, and the test script printed: ${stdout.trim() || '(nothing)'}`)
})
