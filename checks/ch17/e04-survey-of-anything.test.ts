import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch17/e04-survey-of-anything'

const sounds = {
  region: 'Northern Sounds',
  party: 'Northern Sounds party',
  items: [
    { id: 'skerry', name: 'Skerry Light', elevation: 21 },
    { id: 'tolm', name: 'Tolm Head', elevation: 388 },
    { id: 'ness', name: 'Ness of Aird', elevation: 97 },
  ],
}

test('17.4 tsc finds no errors', () => {
  compiles(dir)
})

test('17.4 the type of the items flows through the survey', () => {
  probe(dir, {
    'probe.ts': `import type { Landmark } from './data.ts'
import { mapSurvey, summarise, type Summary, type Survey } from './survey.ts'
interface Peak extends Landmark { kind: 'peak'; firstClimbed: number }
interface Sounding { station: string; depth: number }
declare const peaks: Survey<Peak>
declare const soundings: Survey<Sounding>
declare const plain: Survey
type _default = Expect<Equal<typeof plain.items, Landmark[]>>
type _soundings = Expect<Equal<typeof soundings.items, Sounding[]>>
type _summary = Expect<Equal<Summary<Peak>['highest'], Peak | undefined>>
type _count = Expect<Equal<Summary<Peak>['count'], number>>
const summary = summarise(peaks)
type _highest = Expect<Equal<typeof summary.highest, Peak | undefined>>
const first: number | undefined = summary.highest?.firstClimbed
const ofLandmarks = summarise(plain)
type _landmark = Expect<Equal<typeof ofLandmarks.highest, Landmark | undefined>>
// @ts-expect-error soundings have no elevation to compare
summarise(soundings)
const names = mapSurvey(peaks, (peak) => peak.name)
type _names = Expect<Equal<typeof names, Survey<string>>>
const depths = mapSurvey(soundings, (sounding) => ({ at: sounding.station, fathoms: sounding.depth / 1.8288 }))
type _depths = Expect<Equal<typeof depths.items, { at: string; fathoms: number }[]>>
// @ts-expect-error a peak has no depth
mapSurvey(peaks, (peak) => peak.depth)
`,
  })
})

test('17.4 summarise counts the items and finds the highest', async () => {
  const module = await load(dir, 'survey.ts')
  const summarise = exported(module, 'summarise', 'survey.ts')
  const summary = summarise(sounds)
  mark(summary.region === 'Northern Sounds', `The summary's region should be "Northern Sounds", and it is ${JSON.stringify(summary.region)}.`)
  mark(summary.count === 3, `The summary's count should be 3, and it is ${JSON.stringify(summary.count)}.`)
  mark(summary.highest === sounds.items[1], `The highest item should be Tolm Head, and it is ${JSON.stringify(summary.highest)}.`)
  const empty = summarise({ region: 'Ashen Flats', party: 'Eastern field party', items: [] })
  mark(empty.count === 0 && empty.highest === undefined, 'An empty survey should have a count of 0 and no highest item.')
})

test('17.4 mapSurvey converts every item and keeps the rest', async () => {
  const module = await load(dir, 'survey.ts')
  const mapSurvey = exported(module, 'mapSurvey', 'survey.ts')
  const before = JSON.stringify(sounds)
  const names = mapSurvey(sounds, (item: { name: string }) => item.name)
  mark(names.region === 'Northern Sounds' && names.party === 'Northern Sounds party', 'mapSurvey should keep the region and the party.')
  mark(
    JSON.stringify(names.items) === '["Skerry Light","Tolm Head","Ness of Aird"]',
    `mapSurvey with a function that returns the name should give the three names, and its items are ${JSON.stringify(names.items)}.`,
  )
  mark(JSON.stringify(sounds) === before, 'mapSurvey should return a new survey and leave the one it was given alone.')
  mark(names !== sounds, 'mapSurvey should return a new survey, not the one it was given.')
})

test('17.4 main.ts prints the summary and the labels', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Ironfell: 3 landmarks, the highest is Mount Corrin.', `The first line is "${lines[0]}".`)
  mark(lines[1] === 'Ironfell party: Mount Corrin (2914 m); Harrow Pike (2451 m); Wenlow Pass (1873 m)', `The second line is "${lines[1]}".`)
})
