import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch14/e01-formatters-and-visitors'

test('14.1 tsc finds no errors', () => {
  compiles(dir)
})

test('14.1 Formatter and Visitor are function types, and the functions use them', () => {
  probe(dir, {
    'probe.ts': `import { eachLandmark, inFeet, plain, report, withHeight, type Formatter, type Landmark, type Visitor } from './report.ts'
declare const landmarks: Landmark[]
type _formatter = Expect<Equal<Formatter, (landmark: Landmark) => string>>
type _visitor = Expect<Equal<Visitor, (landmark: Landmark, index: number) => void>>
type _plain = Expect<Equal<typeof plain, Formatter>>
type _withHeight = Expect<Equal<typeof withHeight, Formatter>>
type _inFeet = Expect<Equal<typeof inFeet, Formatter>>
const names: string[] = []
eachLandmark(landmarks, (landmark) => names.push(landmark.name))
eachLandmark(landmarks, (landmark, index) => {
  console.log(index.toFixed(0), landmark.elevation.toFixed(0))
})
// @ts-expect-error a visitor is offered two arguments, so it cannot require three
eachLandmark(landmarks, (landmark, index, total: number) => {})
// @ts-expect-error a visitor's first argument is a landmark, not text
eachLandmark(landmarks, (landmark: string) => {})
const lines: string[] = report(landmarks, (landmark) => landmark.id)
// @ts-expect-error a formatter returns text, not a number
report(landmarks, (landmark) => landmark.elevation)
// @ts-expect-error report needs a formatter
report(landmarks)
type _each = Expect<Equal<ReturnType<typeof eachLandmark>, void>>
type _report = Expect<Equal<ReturnType<typeof report>, string[]>>
`,
  })
})

test('14.1 every formatter returns text, and the report numbers its lines', async () => {
  const module = await load(dir, 'report.ts')
  const corrin = { id: 'corrin', name: 'Mount Corrin', kind: 'peak', elevation: 2914 }
  const sedge = { id: 'sedge', name: 'Lake Sedge', kind: 'lake', elevation: 312 }

  const feet = exported(module, 'inFeet', 'report.ts')(corrin)
  mark(typeof feet === 'string', `inFeet should return text, and it returns the ${typeof feet} ${JSON.stringify(feet)}.`)
  mark(feet === 'Mount Corrin (9560 ft)', `inFeet(Mount Corrin) should be "Mount Corrin (9560 ft)", and it is "${feet}".`)
  const metres = exported(module, 'withHeight', 'report.ts')(corrin)
  mark(metres === 'Mount Corrin (2914 m)', `withHeight(Mount Corrin) should be "Mount Corrin (2914 m)", and it is "${metres}".`)

  const visits: string[] = []
  exported(module, 'eachLandmark', 'report.ts')([corrin, sedge], (landmark: { id: string }, index: number) => visits.push(`${index}:${landmark.id}`))
  mark(visits.join(' ') === '0:corrin 1:sedge', `eachLandmark should call the visitor with each landmark and its index. The visitor saw: ${visits.join(' ') || 'nothing'}.`)

  const lines = exported(module, 'report', 'report.ts')([corrin, sedge], module.plain)
  mark(Array.isArray(lines) && lines.join('|') === '1. Mount Corrin|2. Lake Sedge', `report with plain should give ["1. Mount Corrin", "2. Lake Sedge"], and it gives ${JSON.stringify(lines)}.`)
})

test('14.1 main.ts runs with Node', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines.includes('1. Mount Corrin (9560 ft)'), `The report in feet should have the line "1. Mount Corrin (9560 ft)". main.ts printed:\n${lines.join('\n')}`)
})
