import { test } from 'vitest'
import { at, compiles, mark, probe, readConfig, run } from '../support/survey.ts'

const dir = 'exercises/ch15/e03-erasable-syntax'

test('15.3 tsc reports syntax that cannot be erased, and finds none', () => {
  const options = readConfig(at(dir, 'tsconfig.json')).compilerOptions ?? {}
  mark(options.erasableSyntaxOnly === true, 'tsconfig.json does not yet tell tsc to report syntax that Node cannot erase: that is erasableSyntaxOnly.')
  compiles(dir)
})

test('15.3 Node runs main.ts', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  const reason = /ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX/.test(stderr)
    ? 'Node still finds a parameter property in party.ts: a constructor parameter with public, private or readonly in front of it.'
    : `It printed:\n${stderr}`
  mark(status === 0, `node main.ts stopped with an error. ${reason}`)
  mark(
    lines[0] === 'Coastal party (Saltreach Head, since 1911): a surveyor, a chain bearer, a cook',
    `The first line should be "Coastal party (Saltreach Head, since 1911): a surveyor, a chain bearer, a cook", and it is "${lines[0]}".`,
  )
  mark(
    lines[1] === 'Coastal party (Greywater Mouth, since 1911): a surveyor, a chain bearer, a cook',
    `After the party moves, the second line should be "Coastal party (Greywater Mouth, since 1911): a surveyor, a chain bearer, a cook", and it is "${lines[1]}".`,
  )
})

test('15.3 the fields keep the promises their modifiers made', () => {
  probe(dir, {
    'probe.ts': `import { FieldParty } from './party.ts'
const party = new FieldParty('Coastal party', 'Saltreach Head', 1911)
const name: string = party.name
const base: string = party.base
party.base = 'Greywater Mouth'
const same: FieldParty = party.enlist('a surveyor').enlist('a cook')
const line: string = party.describe()
// @ts-expect-error a party's name never changes
party.name = 'Inland party'
// @ts-expect-error the year a party was founded is not for outsiders
party.founded
// @ts-expect-error the list of members is not for outsiders
party.members
// @ts-expect-error a party is founded in a year, which is a number
new FieldParty('Coastal party', 'Saltreach Head', 'long ago')
// @ts-expect-error a party needs a base and a year
new FieldParty('Coastal party')
`,
  })
})
