import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch14/e03-one-id-or-several'

test('14.3 tsc finds no errors, in lookup.ts or in main.ts', () => {
  compiles(dir)
})

test('14.3 each kind of call gets its own return type', () => {
  probe(dir, {
    'probe.ts': `import { lookup, type Landmark } from './lookup.ts'
const one = lookup('corrin')
type _one = Expect<Equal<typeof one, Landmark | undefined>>
const several = lookup(['corrin', 'sedge'])
type _several = Expect<Equal<typeof several, Landmark[]>>
const none = lookup([])
type _none = Expect<Equal<typeof none, Landmark[]>>
// @ts-expect-error one id may not be in the archive, so the result may be undefined
const sure: Landmark = lookup('atlantis')
// @ts-expect-error an id is text
lookup(42)
// @ts-expect-error ids are text
lookup([86.2, 61])
// @ts-expect-error lookup needs an id, or a list of ids
lookup()
`,
  })
})

test('14.3 lookup still finds what it is asked for', async () => {
  const module = await load(dir, 'lookup.ts')
  const lookup = exported(module, 'lookup', 'lookup.ts')
  const corrin = lookup('corrin')
  mark(corrin?.name === 'Mount Corrin', `lookup('corrin') should be Mount Corrin, and it is ${JSON.stringify(corrin)}.`)
  mark(lookup('atlantis') === undefined, `lookup('atlantis') should be undefined, and it is ${JSON.stringify(lookup('atlantis'))}.`)
  const several = lookup(['sedge', 'corrin', 'atlantis'])
  mark(Array.isArray(several), `lookup with a list of ids should return a list, and it returns ${JSON.stringify(several)}.`)
  const ids = several.map((landmark: { id: string }) => landmark.id).join(', ')
  mark(ids === 'corrin, sedge', `lookup(['sedge', 'corrin', 'atlantis']) should find corrin and sedge, in the archive's order. It found: ${ids || 'nothing'}.`)
})

test('14.3 main.ts runs with Node', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[2] === 'Mount Corrin, 2914 m; Harrow Pike, 2451 m', `The third line should be "Mount Corrin, 2914 m; Harrow Pike, 2451 m", and it is "${lines[2]}".`)
})
