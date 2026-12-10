import { test } from 'vitest'
import { code, compiles, describe, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch23/e04-seal-silenced-index'
const flag = { compilerOptions: { noUncheckedIndexedAccess: true } }

const soundings = [
  { station: 'Skerry Deep', depth: 188 },
  { station: 'Holm Sound', depth: 96 },
  { station: 'Skerry Deep', depth: 214 },
  { station: 'Skerry Deep', depth: 97 },
]

test('23.4 tsc finds no errors with noUncheckedIndexedAccess on', () => {
  compiles(dir, flag)
})

test('23.4 the types are as they were', () => {
  probe(
    dir,
    {
      'probe.ts': `import { reportLine, soundingsAt, type Sounding } from './src/soundings.ts'
type _line = Expect<Equal<typeof reportLine, (all: Sounding[], station: string) => string>>
type _at = Expect<Equal<typeof soundingsAt, (all: Sounding[], station: string) => Sounding[]>>
`,
    },
    flag,
  )
})

test('23.4 a station with soundings gets the same line as before', async () => {
  const { reportLine } = await load(dir, 'src/soundings.ts')
  const skerry = reportLine(soundings, 'Skerry Deep')
  mark(skerry === 'Skerry Deep: 214 m (deepest of 3)', `The line for Skerry Deep should be "Skerry Deep: 214 m (deepest of 3)", as before, and it is "${skerry}".`)
  const holm = reportLine(soundings, 'Holm Sound')
  mark(holm === 'Holm Sound: 96 m (deepest of 1)', `The line for Holm Sound should be "Holm Sound: 96 m (deepest of 1)", as before, and it is "${holm}".`)
})

test('23.4 a station with no soundings gets a line, not a TypeError', async () => {
  const { reportLine } = await load(dir, 'src/soundings.ts')
  for (const all of [soundings, []]) {
    let line: unknown
    try {
      line = reportLine(all, 'Greywater Mouth')
    } catch (error) {
      mark(false, `reportLine for a station with no soundings throws ${describe(error)}. tsc was told there would always be a first sounding, and there is not.`)
    }
    mark(line === 'Greywater Mouth: no soundings', `The line for a station with no soundings should be "Greywater Mouth: no soundings", and it is "${line}".`)
  }
})

test('23.4 the question is answered, not silenced', () => {
  // The exercise forbids ! and casts outright, so this check reads the
  // source. Comments are gone already, and text inside quotes is blanked out.
  const lines = code(dir, 'src/soundings.ts').split('\n')
  const blanked = lines.map((l) => l.replace(/(['"`])(?:\\.|(?!\1).)*\1/g, '""'))
  // A non-null assertion is a ! straight after a name, a ] or a ), and not
  // part of != or !==.
  const bang = blanked.findIndex((l) => /[\w\])]!(?!=)/.test(l))
  mark(
    bang === -1,
    `This line still has a non-null assertion. Even after a check that makes it true today, nothing keeps it true: tsc cannot connect the two. Read the element into a const and test that for undefined.\n      ${lines[bang]?.trim()}`,
  )
  // A cast is `as` and a type. (`as const` is not a cast, and an import can
  // rename with `as`.)
  const cast = blanked.findIndex((l) => !/^\s*(import\b|export\s*[{*])/.test(l) && /\bas\s+(?!const\b)[\w{[(]/.test(l))
  mark(
    cast === -1,
    `This line swaps the ! for an \`as\` cast, which makes the same unchecked claim. Read the element into a const and test that for undefined.\n      ${lines[cast]?.trim()}`,
  )
})
