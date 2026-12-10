import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch19/e04-uncharted-paths'

test('19.4 tsc finds no errors', () => {
  compiles(dir)
})

test('19.4 Paths is every dotted path into a type, and nothing else', () => {
  probe(dir, {
    'probe.ts': `import { corrin, type Landmark } from './landmark.ts'
import { read, type Paths } from './paths.ts'
type _flat = Expect<Equal<Paths<{ east: number; north: number }>, 'east' | 'north'>>
type _nested = Expect<Equal<Paths<{ id: string; position: { east: number; north: number } }>, 'id' | 'position' | 'position.east' | 'position.north'>>
type _list = Expect<Equal<Paths<{ id: string; legs: number[] }>, 'id' | 'legs'>>
type _landmark = Expect<Equal<Paths<Landmark>, 'id' | 'names' | 'position' | 'position.east' | 'position.north' | 'elevation' | 'survey' | 'survey.party' | 'survey.year' | 'survey.instrument' | 'survey.instrument.name' | 'survey.instrument.error'>>
read(corrin, 'elevation')
read(corrin, 'survey.instrument')
read(corrin, 'survey.instrument.error')
// @ts-expect-error there is no eror in an instrument
read(corrin, 'survey.instrument.eror')
// @ts-expect-error a position has no height
read(corrin, 'position.up')
// @ts-expect-error a list is a leaf: the path stops at names
read(corrin, 'names.length')
// @ts-expect-error the path must start at the top
read(corrin, 'instrument.error')
`,
  })
})

test('19.4 read follows a path', async () => {
  const paths = await load(dir, 'paths.ts')
  const read = exported(paths, 'read', 'paths.ts')
  const record = { id: 'tolm', position: { east: 9.4, north: 71.8 }, survey: { instrument: { error: 2 } } }
  mark(read(record, 'id') === 'tolm', 'read(record, "id") should be the id.')
  mark(read(record, 'position.north') === 71.8, 'read(record, "position.north") should be 71.8.')
  mark(read(record, 'survey.instrument.error') === 2, 'read(record, "survey.instrument.error") should be 2.')
  mark(read(record, 'position') === record.position, 'read(record, "position") should be the position object itself.')
})

test('19.4 main.ts prints three values, and none of them is undefined', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'East: 86.2', `The first line is "${lines[0]}".`)
  mark(lines[1] === 'Surveyed in: 1998', `The second line is "${lines[1]}".`)
  mark(lines[2] === 'Instrument error: 0.5 m', `The third line should be "Instrument error: 0.5 m", and it is "${lines[2]}". One of the paths in main.ts is misspelt.`)
})
