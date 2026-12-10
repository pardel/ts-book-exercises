import { afterAll, beforeAll, test } from 'vitest'
import { build, consumer, exportTargets, manifestOf, shipped, type Build, type Consumer } from '../support/ch26.ts'
import { mark } from '../support/survey.ts'

const dir = 'exercises/ch26/e04-seal-source-exports'

// The Coastal party's project: it installs @guild/soundings and uses it.
const consumerFiles = {
  'main.ts': `import { deepest, fathoms, type Sounding } from '@guild/soundings'

const soundings: Sounding[] = [
  { place: 'Skerry Deep', depth: 412 },
  { place: 'Narrow Water', depth: 96 },
]
const deep: Sounding | undefined = deepest(soundings)
const depth: number = fathoms(412)
// @ts-expect-error a depth is a number of metres
fathoms('412')
console.log(\`\${deep?.place}: \${depth} fathoms\`)
`,
}

// Build a copy of the package, and install what npm would ship from it
// into a separate project, as the registry would deliver it.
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

test('26.4 Node runs a project that installed the package', () => {
  const { stdout, stderr, status } = project.run('main.ts')
  mark(
    !/ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING/.test(stderr),
    'The package now ships its TypeScript source, and Node refuses to run it: "Stripping types is currently unsupported for files under node_modules". A published package exports JavaScript: point "exports" at what the build writes.',
  )
  mark(
    !/ERR_MODULE_NOT_FOUND/.test(stderr),
    `The installed package has no file where "exports" points:\n\n  ${firstError(stderr)}\n\nnpm ships what "files" lists, which is dist. What should a consumer's import of '@guild/soundings' find there?`,
  )
  mark(status === 0, `node main.ts, in a project that has installed the package, fails:\n\n  ${firstError(stderr)}`)
  mark(stdout.trim() === 'Skerry Deep: 225.3 fathoms', `The consumer should print "Skerry Deep: 225.3 fathoms", and it prints "${stdout.trim()}".`)
})

test('26.4 tsc finds the package\'s types in that project', () => {
  const { status, output } = project.check()
  mark(!/TS2307/.test(output), `tsc, in a project that has installed the package, cannot find it or its types:\n\n${output}`)
  mark(!/node_modules.*(?<!\.d)\.ts\(/.test(output), `The consumer's tsc is compiling the package's source, under the consumer's own settings:\n\n${output}\n\nA package's types reach consumers as .d.ts files.`)
  mark(status === 0, `tsc, in a project that has installed the package, reports:\n\n${output}`)
})

test('26.4 the package ships dist and none of its source', () => {
  for (const file of ['dist/index.js', 'dist/index.d.ts', 'dist/soundings.js', 'dist/soundings.d.ts']) {
    mark(files.includes(file), `npm pack would not ship ${file}. Leave "files" as it was: ["dist"].`)
  }
  const source = files.filter((file) => file.startsWith('src/'))
  mark(!source.length, `npm pack would ship ${source.join(', ')}. Shipping the source does not help: Node will not run TypeScript from node_modules. Leave "files" as it was.`)
})

test('26.4 every file that "exports" names is one the package ships', () => {
  // tsc recovers from a "types" condition that points at a missing file, by
  // trying the next condition. Other tools do not, so the check looks itself.
  const named = exportTargets(manifestOf(dir).exports).filter((target) => !target.includes('*'))
  const missing = named.filter((target) => !files.includes(target.replace(/^\.\//, '')))
  mark(
    !missing.length,
    `"exports" names ${missing.join(' and ')}, and npm pack would not ship ${missing.length === 1 ? 'that file' : 'those files'}: "files" lists dist. Point every entry of "exports" at a file the build writes.`,
  )
})

/** The line of a Node stack trace that says what went wrong. */
function firstError(stderr: string): string {
  const line = stderr.split('\n').find((text) => /Error/.test(text)) ?? stderr.trim()
  // Shorten the paths of the consumer project, which is in a temporary folder.
  return line.replace(/[^\s'"]*[\\/]\.survey[\\/]runs[\\/]consumer-[^\\/]+[\\/]/g, '…/')
}
