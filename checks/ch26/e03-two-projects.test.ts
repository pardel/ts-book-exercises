import { afterAll, beforeAll, test } from 'vitest'
import { build, type Build } from '../support/ch26.ts'
import { at, mark, readConfig, run } from '../support/survey.ts'

const dir = 'exercises/ch26/e03-two-projects'

// `tsc -b` from the repository's root, in a copy, and `tsc -b src/atlas`
// in another copy: building atlas alone must build what it references.
let whole: Build
let atlasOnly: Build
beforeAll(() => {
  whole = build(dir, ['-b'])
  atlasOnly = build(dir, ['-b', 'src/atlas'])
})
afterAll(() => {
  whole?.remove()
  atlasOnly?.remove()
})

/** tsc's output with the temporary folder's path taken out of it. */
function tidy(output: string): string {
  return output.replace(/[^\s'"]*[\\/]\.survey[\\/]runs[\\/]copy-[^\\/'"]+[\\/]?/g, '')
}

test('26.3 tsc -b builds the whole repository without errors', () => {
  mark(whole.status === 0, `tsc -b reports:\n\n${tidy(whole.output)}`)
})

test('26.3 each project is built into its own folder', () => {
  const misplaced = whole.dist.find((file) => /^atlas\/(units|atlas)\//.test(file))
  mark(!misplaced, `The build wrote dist/${misplaced}: atlas has compiled the units source itself. It should reference the units project instead, and leave rootDir alone.`)
  for (const file of ['units/index.js', 'units/index.d.ts', 'atlas/index.js', 'atlas/index.d.ts', 'atlas/main.js']) {
    mark(
      whole.dist.includes(file),
      file.startsWith('atlas/')
        ? `tsc -b from the root did not write dist/${file}. The root tsconfig.json builds the projects it references, and no others.`
        : `tsc -b from the root did not write dist/${file}.`,
    )
  }
})

test('26.3 atlas references units, so building atlas builds units first', () => {
  const references: { path?: string }[] = readConfig(at(dir, 'src/atlas/tsconfig.json')).references ?? []
  mark(references.length > 0, 'src/atlas/tsconfig.json has no "references": it imports ../units/index.ts, so it must say that it depends on that project.')
  mark(atlasOnly.status === 0, `tsc -b src/atlas reports:\n\n${tidy(atlasOnly.output)}`)
  mark(
    atlasOnly.dist.includes('units/index.d.ts'),
    'tsc -b src/atlas did not build the units project first. Does the reference in src/atlas/tsconfig.json point at ../units?',
  )
})

test('26.3 the built program runs', () => {
  mark(whole.dist.includes('atlas/main.js'), 'There is no dist/atlas/main.js to run yet.')
  const { stdout, stderr, status } = run(whole.dir, 'dist/atlas/main.js')
  mark(status === 0, `node dist/atlas/main.js fails:\n${stderr}`)
  mark(stdout.trim() === 'Mount Corrin: 2914 m (9560 ft)', `node dist/atlas/main.js should print "Mount Corrin: 2914 m (9560 ft)", and it prints "${stdout.trim()}".`)
})
