import { test } from 'vitest'
import { compiles, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch21/e04-global-edition'

test('21.4 tsc finds no errors, in main.ts or in globals.d.ts', () => {
  compiles(dir)
})

test('21.4 ATLAS_EDITION is a global of type Edition, in every file', () => {
  probe(dir, {
    'probe.ts': `import type { Edition } from './edition.ts'
const year: number = ATLAS_EDITION.year
const datum: string = ATLAS_EDITION.datum
// @ts-expect-error an edition has a year and a datum, and no scale
ATLAS_EDITION.scale
// @ts-expect-error the year is a number
const text: string = ATLAS_EDITION.year
type _edition = Expect<Equal<typeof ATLAS_EDITION, Edition>>
`,
  })
})

test('21.4 the type still comes from edition.ts, where it is declared once', () => {
  // The check adds a property to Edition in a copy of edition.ts. However
  // globals.d.ts reaches the type, the global must have the new property.
  probe(
    dir,
    {
      'probe.ts': `const printer: string = ATLAS_EDITION.printer // the check added \`printer: string\` to Edition in its copy of edition.ts
export {}
`,
    },
    { files: { 'edition.ts': 'export interface Edition {\n  year: number\n  datum: string\n  printer: string\n}\n' } },
  )
})

test('21.4 main.ts runs', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Atlas of Hesper, 2031 edition. Heights above Lantern Quay.', `main.ts prints "${lines[0]}".`)
})
