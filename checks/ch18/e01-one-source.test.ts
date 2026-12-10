import { test } from 'vitest'
import { SurveyError, compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch18/e01-one-source'

const corrin = {
  id: 'corrin',
  name: 'Mount Corrin',
  kind: 'peak',
  position: { east: 86.2, north: 61 },
  elevation: 2914,
  surveyedBy: 'Ironfell party',
}

// landmark.ts after a change the Guild might make next year: a new kind, a
// new property, and an elevation that may be missing.
const CHANGED_LANDMARK = `export const KINDS = ['peak', 'pass', 'lake', 'river', 'settlement', 'coast', 'forest', 'glacier'] as const
export type Kind = (typeof KINDS)[number]
export interface GridPoint {
  east: number
  north: number
}
export interface Landmark {
  id: string
  name: string
  kind: Kind
  position: GridPoint
  elevation: number | null
  surveyedBy: string
  firstSurveyed: number
}
`

test('18.1 tsc finds no errors', () => {
  compiles(dir)
})

test('18.1 the three types describe a draft, a summary and a published landmark', () => {
  probe(dir, {
    'probe.ts': `import type { LandmarkDraft, LandmarkSummary, PublishedLandmark } from './derived.ts'
import type { Kind, Landmark } from './landmark.ts'
const started: LandmarkDraft = { name: 'Tolm Head' }
const fuller: LandmarkDraft = { name: 'Tolm Head', kind: 'coast', elevation: 388, surveyedBy: 'Northern Sounds party' }
// @ts-expect-error a draft must have a name
const nameless: LandmarkDraft = { kind: 'coast' }
// @ts-expect-error a draft's kind is one of the Guild's kinds, not any text
const odd: LandmarkDraft = { name: 'Tolm Head', kind: 'headland' }
type _draftKeys = Expect<Equal<keyof LandmarkDraft, keyof Landmark>>
type _draftName = Expect<Equal<LandmarkDraft['name'], string>>
type _draftPosition = Expect<Equal<LandmarkDraft['position'], Landmark['position'] | undefined>>
type _summaryKeys = Expect<Equal<keyof LandmarkSummary, 'id' | 'name' | 'kind'>>
type _summaryKind = Expect<Equal<LandmarkSummary['kind'], Kind>>
declare const published: PublishedLandmark
type _publishedKeys = Expect<Equal<keyof PublishedLandmark, keyof Landmark>>
const height: number = published.elevation
// @ts-expect-error a published elevation cannot be changed
published.elevation = 9560
// @ts-expect-error nor can a published name
published.name = 'Corrin'
`,
  })
})

test('18.1 the three types follow a change to Landmark', () => {
  try {
    probe(
      dir,
      {
        'probe.ts': `import type { LandmarkDraft, LandmarkSummary, PublishedLandmark } from './derived.ts'
import type { Landmark } from './landmark.ts'
const draft: LandmarkDraft = { name: 'Aird Glacier', kind: 'glacier', elevation: null, firstSurveyed: 1998 }
type _draftYear = Expect<Equal<LandmarkDraft['firstSurveyed'], number | undefined>>
type _draftKeys = Expect<Equal<keyof LandmarkDraft, keyof Landmark>>
// @ts-expect-error a summary lists what it sends out (Pick), so a property added to Landmark later is not in it. An Omit lets every new property through
type _summaryLeak = LandmarkSummary['firstSurveyed']
const summary: LandmarkSummary = { id: 'aird', name: 'Aird Glacier', kind: 'glacier' }
type _summaryKeys = Expect<Equal<keyof LandmarkSummary, 'id' | 'name' | 'kind'>>
declare const published: PublishedLandmark
const year: number = published.firstSurveyed
const height: number | null = published.elevation
// @ts-expect-error the new property is readonly as well
published.firstSurveyed = 1887
`,
      },
      { files: { 'landmark.ts': CHANGED_LANDMARK } },
    )
  } catch (error) {
    if (!(error instanceof SurveyError)) throw error
    throw new SurveyError(
      `The check changed Landmark in a copy of your exercise: a new kind 'glacier', a new property firstSurveyed: number, and an elevation that may be null. Types computed from Landmark follow such a change by themselves: the draft and the published record gain what Landmark gained, and the summary still has its three properties and no more. Yours did not.\n\n${error.message}`,
    )
  }
})

test('18.1 summarise sends out three properties and no more', async () => {
  const derived = await load(dir, 'derived.ts')
  const summarise = exported(derived, 'summarise', 'derived.ts')
  const summary = summarise(corrin)
  const keys = Object.keys(summary).sort().join(', ')
  mark(keys === 'id, kind, name', `A summary should have the properties id, kind and name, and this one has: ${keys}.`)
  mark(summary.id === 'corrin' && summary.name === 'Mount Corrin' && summary.kind === 'peak', `The summary of Mount Corrin is ${JSON.stringify(summary)}.`)
})

test('18.1 publish returns a frozen copy', async () => {
  const derived = await load(dir, 'derived.ts')
  const publish = exported(derived, 'publish', 'derived.ts')
  const working = { ...corrin }
  const published = publish(working)
  mark(published !== working, 'publish should return a copy, and it returned the landmark it was given.')
  mark(JSON.stringify(published) === JSON.stringify(corrin), `The published copy should have the same contents as the landmark, and it is ${JSON.stringify(published)}.`)
  mark(Object.isFrozen(published), 'The published copy should be frozen with Object.freeze, so that a change is stopped at run time as well.')
  mark(!Object.isFrozen(working), 'publish froze the landmark it was given. Freeze the copy, and leave the original for the field party to keep working on.')
})
