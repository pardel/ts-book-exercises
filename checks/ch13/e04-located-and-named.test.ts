import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch13/e04-located-and-named'

test('13.4 tsc finds no errors', () => {
  compiles(dir)
})

test('13.4 something Labelled is Located and Named at once', () => {
  probe(dir, {
    'probe.ts': `import { caption, label, westernmost, type Labelled, type Located, type Named } from './chart.ts'
const where: Located = { east: 12, north: 48.5 }
const who: Named = { name: 'Lantern Quay' }
const quay: Labelled = { east: 12, north: 48.5, name: 'Lantern Quay' }
const asLocated: Located = quay
const asNamed: Named = quay
const corrin = { id: 'corrin', name: 'Mount Corrin', kind: 'peak', east: 86.2, north: 61, elevation: 2914 }
const text: string = caption(corrin)
const named: Labelled = label(where, 'Lantern Quay')
const fixed: readonly Labelled[] = [quay, corrin]
const west = westernmost(fixed)
const name: string | undefined = west?.name
// @ts-expect-error a position alone has no name to print
caption(where)
// @ts-expect-error a name alone has no position to print it at
caption(who)
// @ts-expect-error a Labelled needs a north as well
const half: Labelled = { east: 12, name: 'Lantern Quay' }
// @ts-expect-error a name is text
const numbered: Labelled = { east: 12, north: 48.5, name: 7 }
// @ts-expect-error label takes a position first, and a name alone is not one
label(who, 'Lantern Quay')
// @ts-expect-error westernmost may return undefined: the list may be empty
west.name
type _located = Expect<Equal<Located, { east: number; north: number }>>
type _named = Expect<Equal<Named, { name: string }>>
type _labelled = Expect<Equal<Labelled, Located & Named>>
type _caption = Expect<Equal<typeof caption, (feature: Labelled) => string>>
type _label = Expect<Equal<typeof label, (position: Located, name: string) => Labelled>>
type _westernmost = Expect<Equal<typeof westernmost, (features: readonly Labelled[]) => Labelled | undefined>>
`,
  })
})

test('13.4 the chart functions work, and label leaves its argument alone', async () => {
  const module = await load(dir, 'chart.ts')
  const caption = exported(module, 'caption', 'chart.ts')
  const label = exported(module, 'label', 'chart.ts')
  const westernmost = exported(module, 'westernmost', 'chart.ts')
  const corrin = { name: 'Mount Corrin', east: 86.2, north: 61 }
  mark(caption(corrin) === 'Mount Corrin @ 86.2E 61.0N', `caption(Mount Corrin) should be "Mount Corrin @ 86.2E 61.0N", and it is "${caption(corrin)}".`)

  const camp = { east: 80.4, north: 57.9, tents: 6 }
  const highCamp = label(camp, 'High Camp')
  mark(highCamp?.name === 'High Camp' && highCamp?.east === 80.4 && highCamp?.north === 57.9, `label(camp, 'High Camp') should have the camp's east and north and the name, and it is ${JSON.stringify(highCamp)}.`)
  mark(!('name' in camp), `label wrote the name into the position it was given: the camp's record is now ${JSON.stringify(camp)}. Return a new object: { ...position, name }.`)
  mark(highCamp !== camp, 'label returned the object it was given. It should return a new one.')

  mark(westernmost([corrin, highCamp])?.name === 'High Camp', 'westernmost([Mount Corrin, High Camp]) should be High Camp, at 80.4 east.')
  mark(westernmost([]) === undefined, 'westernmost([]) should be undefined.')
})

test('13.4 main.ts still runs with Node', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[1] === 'High Camp @ 80.4E 57.9N', `The second line of main.ts's output should be "High Camp @ 80.4E 57.9N", and it is "${lines[1]}".`)
  mark(lines[3] === `The camp's own record: {"east":80.4,"north":57.9,"tents":6}`, `The last line of main.ts's output should show the camp without a name, and it is "${lines[3]}".`)
})
