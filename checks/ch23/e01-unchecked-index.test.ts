import { test } from 'vitest'
import { at, code, compiles, describe, load, mark, probe, readConfig, SurveyError } from '../support/survey.ts'

const dir = 'exercises/ch23/e01-unchecked-index'
// The check switches the flag on itself as well, so the code is always
// judged with it.
const flag = { compilerOptions: { noUncheckedIndexedAccess: true } }

const corrin = { id: 'corrin', name: 'Mount Corrin', elevation: 2914 }
const harrow = { id: 'harrow', name: 'Harrow Pike', elevation: 2451 }
const sedge = { id: 'sedge', name: 'Lake Sedge', elevation: 312 }

/** Call a function, and turn a throw into a failed check that says what was called. */
function calling<T>(what: string, call: () => T): T {
  try {
    return call()
  } catch (error) {
    throw new SurveyError(`${what} should not throw, and it throws ${describe(error)}`)
  }
}

test('23.1 tsconfig.json switches on noUncheckedIndexedAccess', () => {
  const options = readConfig(at(dir, 'tsconfig.json')).compilerOptions ?? {}
  mark(options.noUncheckedIndexedAccess === true, 'tsconfig.json does not switch on "noUncheckedIndexedAccess" yet.')
  mark(options.strict !== false, 'Leave "strict" on: noUncheckedIndexedAccess reports nothing useful without strictNullChecks.')
})

test('23.1 tsc finds no errors with the flag on', () => {
  compiles(dir, flag)
})

test('23.1 the types admit what can be missing', () => {
  probe(
    dir,
    {
      'probe.ts': `import { elevationOf, highest, initials, steepest, type Landmark } from './src/summary.ts'
type _highest = Expect<Equal<ReturnType<typeof highest>, Landmark | undefined>>
const top: Landmark | undefined = highest([{ id: 'corrin', name: 'Mount Corrin', elevation: 2914 }])
type _elevation = Expect<Equal<ReturnType<typeof elevationOf>, number>>
type _steepest = Expect<Equal<ReturnType<typeof steepest>, number>>
type _initials = Expect<Equal<ReturnType<typeof initials>, string>>
// @ts-expect-error an empty list has no highest landmark, so the caller must check
highest([]).name
`,
    },
    flag,
  )
})

test('23.1 highest: an empty list has no highest landmark', async () => {
  const { highest } = await load(dir, 'src/summary.ts')
  const top = calling('highest([corrin, harrow, sedge])', () => highest([harrow, corrin, sedge]))
  mark(top?.id === 'corrin', `The highest of Harrow Pike, Mount Corrin and Lake Sedge should be Mount Corrin, and it is ${JSON.stringify(top)}.`)
  const none = calling('highest([])', () => highest([]))
  mark(none === undefined, `highest([]) should be undefined, and it is ${JSON.stringify(none)}.`)
})

test('23.1 elevationOf: an unknown id is a RangeError', async () => {
  const { elevationOf } = await load(dir, 'src/summary.ts')
  const heights = { corrin: 2914, greymouth: 0 }
  mark(elevationOf(heights, 'corrin') === 2914, `elevationOf(heights, 'corrin') should be 2914, and it is ${elevationOf(heights, 'corrin')}.`)
  const sea = calling(`elevationOf(heights, 'greymouth')`, () => elevationOf(heights, 'greymouth'))
  mark(sea === 0, `Greywater Mouth is at sea level: elevationOf(heights, 'greymouth') should be 0, and it is ${JSON.stringify(sea)}. An elevation of 0 is recorded, not missing.`)
  let result: unknown
  let thrown: unknown
  try {
    result = elevationOf(heights, 'atlantis')
  } catch (error) {
    thrown = error
  }
  mark(thrown !== undefined, `elevationOf(heights, 'atlantis') should throw a RangeError, and it returns ${JSON.stringify(result)}.`)
  mark(thrown instanceof RangeError, `elevationOf(heights, 'atlantis') should throw a RangeError, and it throws ${describe(thrown)}`)
  mark(thrown.message.includes('atlantis'), `The RangeError's message should name the id, and it is "${thrown.message}".`)
})

test('23.1 steepest: a route with no legs has climbed 0', async () => {
  const { steepest } = await load(dir, 'src/summary.ts')
  mark(steepest([612, 441]) === 612, `steepest([612, 441]) should be 612, and it is ${steepest([612, 441])}.`)
  mark(steepest([120, 441, 612]) === 612, `steepest([120, 441, 612]) should be 612, and it is ${steepest([120, 441, 612])}.`)
  const none = calling('steepest([])', () => steepest([]))
  mark(none === 0, `steepest([]) should be 0, and it is ${String(none)}.`)
})

test('23.1 initials: an empty word adds nothing', async () => {
  const { initials } = await load(dir, 'src/summary.ts')
  mark(initials('Mount Corrin') === 'MC', `initials('Mount Corrin') should be "MC", and it is "${initials('Mount Corrin')}".`)
  const doubled = calling(`initials('Mount  Corrin'), with two spaces,`, () => initials('Mount  Corrin'))
  mark(doubled === 'MC', `initials('Mount  Corrin'), with two spaces, should be "MC", and it is "${doubled}".`)
  const empty = calling(`initials('')`, () => initials(''))
  mark(empty === '', `initials('') should be "", and it is "${empty}".`)
})

test('23.1 no error was silenced with ! or a cast', () => {
  // The exercise forbids both outright, so this check reads the source.
  // Comments are gone already, and text inside quotes is blanked out, so
  // that a "!" or an "as" in a message is not counted.
  const lines = code(dir, 'src/summary.ts').split('\n')
  const blanked = lines.map((l) => l.replace(/(['"`])(?:\\.|(?!\1).)*\1/g, '""'))
  // A non-null assertion is a ! straight after a name, a ] or a ), and not
  // part of != or !==.
  const bang = blanked.findIndex((l) => /[\w\])]!(?!=)/.test(l))
  mark(bang === -1, `This line uses a non-null assertion, which silences the question without answering it:\n      ${lines[bang]?.trim()}`)
  // A cast is `as` and a type. (`as const` is not a cast, and an import can
  // rename with `as`.)
  const cast = blanked.findIndex((l) => !/^\s*(import\b|export\s*[{*])/.test(l) && /\bas\s+(?!const\b)[\w{[(]/.test(l))
  mark(
    cast === -1,
    `This line uses an \`as\` cast, which silences the question the same way a ! does: tsc takes your word, and nothing checks it when the code runs.\n      ${lines[cast]?.trim()}`,
  )
})
