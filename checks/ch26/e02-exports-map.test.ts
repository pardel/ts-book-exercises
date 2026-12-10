import { afterAll, beforeAll, test } from 'vitest'
import {
  build,
  consumer,
  manifestOf,
  NODE_IMPORT_CONDITIONS,
  NODE_REQUIRE_CONDITIONS,
  resolveExport,
  shipped,
  TSC_CONDITIONS,
  type Build,
  type Consumer,
} from '../support/ch26.ts'
import { mark } from '../support/survey.ts'

const dir = 'exercises/ch26/e02-exports-map'

// A project that uses the package the way another guild would.
const consumerFiles = {
  'main.ts': `import { distance, type GridPoint } from '@guild/atlas'
import { feet, FEET_PER_METRE } from '@guild/atlas/units'

const quay: GridPoint = { east: 12, north: 48.5 }
const corrin: GridPoint = { east: 86.2, north: 61 }
const km: number = distance(quay, corrin)
const ft: number = feet(2914)
// @ts-expect-error a grid point's coordinates are numbers
distance({ east: '12', north: 48.5 }, corrin)
// @ts-expect-error feet takes a number of metres
feet('2914')
console.log(\`\${km} km, \${ft} ft, \${FEET_PER_METRE}\`)
`,
  'deep.mjs': `try {
  await import('@guild/atlas/dist/internal/round.js')
  console.log('imported')
} catch (error) {
  console.log(error.code)
}
`,
  'old.cjs': `const { distance } = require('@guild/atlas')
console.log(distance({ east: 0, north: 0 }, { east: 3, north: 4 }))
`,
}

// Build a copy of the package once, and install what npm would ship from
// it into a consumer project. Both are removed at the end.
let built: Build
let files: string[]
let project: Consumer
beforeAll(() => {
  // A package.json that is not valid JSON stops everything else, so say that first.
  manifestOf(dir)
  built = build(dir)
  mark(built.status === 0, `The package does not build:\n\n${built.output}`)
  files = shipped(built.dir)
  project = consumer([built.dir], consumerFiles)
})
afterAll(() => {
  project?.remove()
  built?.remove()
})

test('26.2 the package ships dist, and nothing else of the Guild\'s', () => {
  for (const file of ['dist/index.js', 'dist/index.d.ts', 'dist/units.js', 'dist/units.d.ts']) {
    mark(files.includes(file), `npm pack would not ship ${file}. "files" should list the dist folder.`)
  }
  const extra = files.filter((file) => file.startsWith('src/') || /^tsconfig/.test(file))
  mark(
    !extra.length,
    `npm pack would ship ${extra.slice(0, 4).join(', ')}${extra.length > 4 ? ` and ${extra.length - 4} more` : ''}. A "files" list in package.json names what is published; everything else stays at home.`,
  )
})

test('26.2 the exports map answers tsc with declarations and Node with JavaScript', () => {
  const exportsField = manifestOf(dir).exports
  mark(exportsField !== undefined, 'package.json has no "exports" yet: nothing says what may be imported from the package.')
  // Which file answers is the package's business. That it is the right kind
  // of file, and one that npm ships, is this test's. The tests below then
  // use the package, and find out whether it is the right file.
  const ships = (target: string) => files.includes(target.replace(/^\.\//, ''))
  for (const subpath of ['.', './units']) {
    const spec = subpath === '.' ? '@guild/atlas' : '@guild/atlas/units'
    const forNode = resolveExport(exportsField, subpath, NODE_IMPORT_CONDITIONS)
    mark(forNode !== undefined, `The exports map has no answer for '${spec}': it needs a "${subpath}" entry.`)
    mark(forNode.startsWith('./'), `For '${spec}', the map names ${forNode}. Paths in "exports" start with ./ (Node refuses any other).`)
    mark(/\.m?js$/.test(forNode), `For '${spec}', the map sends Node to ${forNode}. Node needs JavaScript: point "default" at a .js file that the build writes.`)
    mark(ships(forNode), `For '${spec}', the map sends Node to ${forNode}, and npm pack would ship no such file. Is the path right? Build, and look in dist.`)
    const forTsc = resolveExport(exportsField, subpath, TSC_CONDITIONS)
    mark(
      forTsc !== undefined && /\.d\.m?ts$/.test(forTsc),
      `For '${spec}', a resolver that asks for "types" is sent to ${forTsc}, which is not a declaration file. Give the entry a "types" condition that points at a .d.ts file, and put it first: conditions are tried in the order they are written, and "default" matches everyone.`,
    )
    mark(ships(forTsc), `For '${spec}', the "types" condition points at ${forTsc}, and npm pack would ship no such file. Is the path right? Build, and look in dist.`)
  }
})

test('26.2 a project that installs the package gets its types', () => {
  const { status, output } = project.check()
  mark(!/TS2307/.test(output), `tsc, in a project that has installed the package, cannot find it:\n\n${output}`)
  mark(!/TS2578/.test(output), `The consumer's wrong calls are accepted, so the package's types are not reaching it:\n\n${output}`)
  mark(status === 0, `tsc, in a project that has installed the package, reports:\n\n${output}`)
})

test('26.2 Node runs a project that imports the package by name', () => {
  const { stdout, stderr, status } = project.run('main.ts')
  mark(status === 0, `node main.ts, in a project that has installed the package, fails:\n\n${firstError(stderr)}`)
  mark(stdout.trim() === '75.2 km, 9560 ft, 3.28084', `The consumer should print "75.2 km, 9560 ft, 3.28084", and it prints "${stdout.trim()}".`)
})

test('26.2 the internals cannot be imported', () => {
  const { stdout } = project.run('deep.mjs')
  mark(
    stdout.trim() === 'ERR_PACKAGE_PATH_NOT_EXPORTED',
    stdout.trim() === 'imported'
      ? "A consumer can import '@guild/atlas/dist/internal/round.js'. Only the paths in the exports map should be importable: '.' and './units'."
      : `Importing '@guild/atlas/dist/internal/round.js' should be refused with ERR_PACKAGE_PATH_NOT_EXPORTED, and it gives ${stdout.trim()}.`,
  )
})

test('26.2 a CommonJS project can require the package', () => {
  const exportsField = manifestOf(dir).exports
  const { stdout, stderr, status } = project.run('old.cjs')
  mark(exportsField !== undefined, 'package.json has no "exports" yet.')
  const forRequire = resolveExport(exportsField, '.', NODE_REQUIRE_CONDITIONS)
  mark(
    forRequire !== undefined || status === 0,
    `require('@guild/atlas') finds no entry in the exports map. An "import" condition matches import and not require; "default" matches both.`,
  )
  mark(status === 0, `require('@guild/atlas') fails in Node:\n\n${firstError(stderr)}`)
  mark(stdout.trim() === '5', `require('@guild/atlas').distance should work, and the script printed "${stdout.trim()}".`)
})

/** The line of a Node stack trace that says what went wrong. */
function firstError(stderr: string): string {
  const line = stderr.split('\n').find((text) => /Error/.test(text)) ?? stderr.trim()
  // Shorten the paths of the consumer project, which is in a temporary folder.
  return line.replace(/[^\s'"]*[\\/]\.survey[\\/]runs[\\/]consumer-[^\\/]+[\\/]/g, '…/')
}
