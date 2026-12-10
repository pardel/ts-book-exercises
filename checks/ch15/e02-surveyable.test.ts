import { test } from 'vitest'
import { compiles, load, mark, probe, run, source, typecheck } from '../support/survey.ts'

const dir = 'exercises/ch15/e02-surveyable'

test('15.2 tsc finds no errors, in places.ts or in main.ts', () => {
  compiles(dir)
})

test('15.2 each class says that it implements Surveyable', () => {
  // `implements` does not change a class's type, so it cannot be seen from
  // outside. What it changes is where tsc reports a class that does not fit.
  // So: add a member to the interface in a copy, and see where tsc points.
  const original = source(dir, 'survey.ts')
  mark(original.includes('readonly id: string'), 'Leave survey.ts as it was: the contract is right, and the classes have to meet it.')
  const stricter = original.replace('readonly id: string', 'readonly id: string\n  readonly surveyedIn: number')
  const { diagnostics } = typecheck(dir, { files: { 'survey.ts': stricter } })
  for (const name of ['Peak', 'Lake']) {
    const atTheClass = diagnostics.some(
      (d) => d.file === 'places.ts' && (d.code === 2420 || d.code === 2416) && d.message.includes(`'${name}'`) && d.message.includes("'Surveyable'"),
    )
    mark(
      atTheClass,
      `The check added a member to Surveyable, in a copy of survey.ts. tsc should then report class ${name} in places.ts, and it does not: it only complains where a ${name} is used. ${name} does not yet say that it implements Surveyable. (Say it on class ${name} itself, even if a base class says it too.)`,
    )
  }
})

test('15.2 a label is a property that cannot be assigned, and a position is a GridPoint', () => {
  probe(dir, {
    'probe.ts': `import { Lake, Peak } from './places.ts'
import { gazetteer, type GridPoint, type Surveyable } from './survey.ts'
const corrin = new Peak('corrin', 'Mount Corrin', 86.2, 61, 2914)
const sedge = new Lake('sedge', 'Lake Sedge', 52.7, 44.9)
const entries: Surveyable[] = [corrin, sedge]
const lines: string[] = gazetteer([corrin, sedge])
type _peakLabel = Expect<Equal<Peak['label'], string>>
type _lakeLabel = Expect<Equal<Lake['label'], string>>
type _peakPosition = Expect<Equal<ReturnType<Peak['position']>, GridPoint>>
type _lakePosition = Expect<Equal<ReturnType<Lake['position']>, GridPoint>>
// @ts-expect-error a peak's label is worked out, not assigned
corrin.label = 'Corrin'
// @ts-expect-error a lake's label is worked out, not assigned
sedge.label = 'Sedge'
corrin.elevation = 2915
sedge.sound(31)
`,
  })
})

test('15.2 labels are worked out when they are read', async () => {
  const { Lake, Peak } = await load(dir, 'places.ts')
  const { gazetteer } = await load(dir, 'survey.ts')

  const corrin = new Peak('corrin', 'Mount Corrin', 86.2, 61, 2914)
  mark(typeof corrin.label === 'string', `Surveyable asks for a label that is read as a property: peak.label, not peak.label(). On a Peak it is ${typeof corrin.label === 'function' ? 'a method' : 'missing'}.`)
  mark(corrin.label === 'Mount Corrin (2914 m)', `Mount Corrin's label should be "Mount Corrin (2914 m)", and it is ${JSON.stringify(corrin.label)}.`)
  corrin.elevation = 2915
  mark(corrin.label === 'Mount Corrin (2915 m)', `After a resurvey set the elevation to 2915, the label is still "${corrin.label}". A getter works the label out each time it is read.`)
  const position = corrin.position()
  mark(
    !Array.isArray(position) && position?.east === 86.2 && position?.north === 61,
    `A peak's position should be { east: 86.2, north: 61 }, and it is ${JSON.stringify(position)}.`,
  )

  const sedge = new Lake('sedge', 'Lake Sedge', 52.7, 44.9)
  mark(typeof sedge.label === 'string', `Surveyable asks for a label that is read as a property: lake.label, not lake.label(). On a Lake it is ${typeof sedge.label === 'function' ? 'a method' : 'missing'}.`)
  sedge.sound(18)
  mark(sedge.label === 'Lake Sedge (18 m deep)', `After one sounding of 18 m, the lake's label should be "Lake Sedge (18 m deep)", and it is ${JSON.stringify(sedge.label)}.`)
  sedge.sound(31)
  mark(sedge.label === 'Lake Sedge (31 m deep)', `After a deeper sounding of 31 m, the lake's label should be "Lake Sedge (31 m deep)", and it is ${JSON.stringify(sedge.label)}.`)

  const lines = gazetteer([corrin, sedge])
  mark(
    lines.join('|') === 'Mount Corrin (2915 m) [86.2E 61.0N]|Lake Sedge (31 m deep) [52.7E 44.9N]',
    `The gazetteer should list both entries with their grid references, and it gives ${JSON.stringify(lines)}.`,
  )
})

test('15.2 main.ts runs with Node', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Mount Corrin (2914 m) [86.2E 61.0N]', `The first line should be "Mount Corrin (2914 m) [86.2E 61.0N]", and it is "${lines[0]}".`)
  mark(lines[1] === 'Lake Sedge (31 m deep) [52.7E 44.9N]', `The second line should be "Lake Sedge (31 m deep) [52.7E 44.9N]", and it is "${lines[1]}".`)
})
