import { test } from 'vitest'
import { exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch22/e04-seal-short-guard'
const file = 'src/landmarks.ts'

const show = (value: unknown) => (value === undefined ? 'undefined' : JSON.stringify(value))
const holm = { name: 'Holm Fell', kind: 'peak', elevation: 1340 }

test('22.4 the signatures are as the party wrote them, and tsc finds no errors', () => {
  probe(dir, {
    'probe.ts': `import { importLandmarks, isLandmark, meanElevation, type Landmark } from './src/landmarks.ts'
declare const raw: unknown
if (isLandmark(raw)) {
  type _narrowed = Expect<Equal<typeof raw, Landmark>>
  const height: number = raw.elevation
}
type _import = Expect<Equal<typeof importLandmarks, (text: string) => Landmark[]>>
type _mean = Expect<Equal<typeof meanElevation, (landmarks: Landmark[]) => number>>
`,
  })
})

test('22.4 isLandmark is true for landmarks', async () => {
  const isLandmark = exported(await load(dir, file), 'isLandmark', file)
  for (const value of [
    holm,
    { name: 'Cape Varran', kind: 'coast', elevation: 212 },
    { name: 'Skerry Mouth', kind: 'coast', elevation: 0 },
    { name: 'Sounding Tarn', kind: 'lake', elevation: 455, depth: 31 },
  ]) {
    const note = 'depth' in value ? ' An extra property does not stop a value being a Landmark.' : value.elevation === 0 ? ' Sea level is a height: 0 is a number.' : ''
    mark(isLandmark(value) === true, `isLandmark(${show(value)}) should be true: it has a name, a kind and an elevation of the right types.${note}`)
  }
})

test('22.4 isLandmark is false for everything its return type does not describe', async () => {
  const isLandmark = exported(await load(dir, file), 'isLandmark', file)
  const not: Array<[value: unknown, why: string]> = [
    [null, 'null is not a landmark'],
    [undefined, 'undefined is not a landmark'],
    ['Holm Fell', 'a string is not a landmark'],
    [1340, 'a number is not a landmark'],
    [[], 'an empty array is not a landmark'],
    [['Holm Fell', 'peak', 1340], 'an array is not a landmark'],
    [{}, 'it has none of the properties'],
    [{ name: 'Holm Fell' }, 'it has no kind and no elevation'],
    [{ name: 'Holm Fell', kind: 'peak' }, 'it has no elevation'],
    [{ name: 'Holm Fell', elevation: 1340 }, 'it has no kind'],
    [{ kind: 'peak', elevation: 1340 }, 'it has no name'],
    [{ ...holm, elevation: '1340' }, 'its elevation is a string'],
    [{ ...holm, elevation: null }, 'its elevation is null'],
    [{ ...holm, name: 7 }, 'its name is a number'],
    [{ ...holm, kind: 'lighthouse' }, "'lighthouse' is not one of the kinds"],
    [{ ...holm, kind: 7 }, 'its kind is a number'],
  ]
  for (const [value, why] of not) {
    mark(isLandmark(value) === false, `isLandmark(${show(value)}) should be false: ${why}. A guard that says true here lets the value through with the type Landmark.`)
  }
})

test('22.4 a record with a string for its elevation no longer reaches the summary', async () => {
  const landmarks = await load(dir, file)
  const importLandmarks = exported(landmarks, 'importLandmarks', file)
  const meanElevation = exported(landmarks, 'meanElevation', file)
  const imported = importLandmarks(JSON.stringify([holm, { name: 'Skerry Light', kind: 'settlement', elevation: '18' }, { name: 'Cape Varran', kind: 'coast', elevation: 212 }]))
  mark(imported.length === 2, `Of Holm Fell, Skerry Light (elevation "18") and Cape Varran, two are landmarks. importLandmarks kept ${imported.length}.`)
  mark(meanElevation(imported) === 776, `Their mean elevation is (1340 + 212) / 2 = 776, and meanElevation gives ${meanElevation(imported)}.`)
  const { lines, stderr, status } = run(dir, 'src/main.ts')
  mark(status === 0, `node src/main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === '2 landmarks, mean elevation 776.0 m', `main.ts should print "2 landmarks, mean elevation 776.0 m", and it prints "${lines[0]}".`)
})
