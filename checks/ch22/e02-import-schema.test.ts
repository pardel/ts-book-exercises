import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run, source } from '../support/survey.ts'

const dir = 'exercises/ch22/e02-import-schema'
const file = 'src/import.ts'

test('22.2 tsc finds no errors', () => {
  compiles(dir)
})

test('22.2 the type of an imported landmark comes from the schema', () => {
  probe(dir, {
    'probe.ts': `import type { z } from 'zod'
import { importLandmarks, LandmarkSchema, type ImportedLandmark, type ImportResult } from './src/import.ts'
type Kind = 'peak' | 'pass' | 'lake' | 'river' | 'settlement' | 'coast' | 'forest'
const holm: ImportedLandmark = { id: 'holm', name: 'Holm Fell', kind: 'peak', east: 38.2, north: 93, elevation: 1340 }
const varran: ImportedLandmark = { ...holm, kind: 'coast', surveyed: '2031-06-14' }
// @ts-expect-error an elevation is a number
const text: ImportedLandmark = { ...holm, elevation: '1340' }
// @ts-expect-error 'lighthouse' is not a kind of landmark
const light: ImportedLandmark = { ...holm, kind: 'lighthouse' }
// @ts-expect-error a landmark needs a position
const nowhere: ImportedLandmark = { id: 'holm', name: 'Holm Fell', kind: 'peak', elevation: 1340 }
type _landmark = Expect<Equal<ImportedLandmark, { id: string; name: string; kind: Kind; east: number; north: number; elevation: number; surveyed?: string | undefined }>>
type _result = Expect<Equal<ReturnType<typeof importLandmarks>, ImportResult>>
// The type and the schema describe the same thing, however the type is written.
type _derived = Expect<Equal<ImportedLandmark, z.infer<typeof LandmarkSchema>>>
const checked = LandmarkSchema.safeParse(holm)
if (checked.success) {
  const landmark: ImportedLandmark = checked.data
}
`,
  })
})

test('22.2 the party\'s file gives three landmarks and three problems', async () => {
  const importLandmarks = exported(await load(dir, file), 'importLandmarks', file)
  const { landmarks, problems } = importLandmarks(source(dir, 'data/northern-sounds.json'))
  mark(Array.isArray(landmarks) && Array.isArray(problems), 'importLandmarks should return { landmarks, problems }, both arrays.')
  const ids = landmarks.map((landmark: { id?: unknown }) => landmark?.id).join(', ')
  mark(
    ids === 'varran, holm, tarn',
    `From data/northern-sounds.json, the landmarks that pass are varran, holm and tarn, in that order. importLandmarks returned: ${ids || 'none'}.${ids === 'varran, holm' ? " Sounding Tarn's extra `depth` is not a problem: z.object leaves out what the schema does not describe." : ''}`,
  )
  mark(
    !('depth' in landmarks[2]),
    'Sounding Tarn comes back with a `depth`, which the schema does not describe and the type does not have. Keep result.data, the value Zod returns, not the record that went in.',
  )
  mark(problems.length === 3, `The file has three things wrong with it (two in record 3 and one in record 4), so there should be three problems. There are ${problems.length}:\n  ${problems.join('\n  ')}`)
  for (const start of ['Record 3: kind: ', 'Record 3: elevation: ', 'Record 4: elevation: ']) {
    mark(
      problems.some((problem: string) => problem.startsWith(start) && problem.length > start.length + 5),
      `One of the problems should start with "${start}" and go on with the issue's message. The problems are:\n  ${problems.join('\n  ')}`,
    )
  }
})

test('22.2 importLandmarks never throws, whatever the file holds', async () => {
  const importLandmarks = exported(await load(dir, file), 'importLandmarks', file)
  const attempt = (text: string) => {
    try {
      return importLandmarks(text)
    } catch (error) {
      mark(false, `importLandmarks(${JSON.stringify(text)}) threw ${error instanceof Error ? `${error.name}: ${error.message}` : error}. It should return the problem instead.`)
    }
  }
  for (const [text, what] of [
    ['Depths to follow by pigeon', 'text that is not JSON'],
    ['{"id":"holm","name":"Holm Fell"}', 'one record that is not in a list'],
    ['"varran"', 'a string'],
  ]) {
    const result = attempt(text)
    mark(result.landmarks.length === 0 && result.problems.length === 1, `For ${what}, importLandmarks should return no landmarks and one problem. It returned ${result.landmarks.length} and ${result.problems.length}.`)
  }
  const empty = attempt('[]')
  mark(empty.landmarks.length === 0 && empty.problems.length === 0, 'An empty list is a valid file: no landmarks, and no problems.')
  const odd = attempt('[null, 7, {"id":"holm","name":"Holm Fell","kind":"peak","east":38.2,"north":93,"elevation":1340}]')
  mark(odd.landmarks.length === 1, `From a list of null, 7 and Holm Fell, one landmark should be imported. There are ${odd.landmarks.length}.`)
  mark(
    odd.problems.length === 2 && odd.problems[0].startsWith('Record 1: ') && odd.problems[1].startsWith('Record 2: '),
    `null and 7 are not records, so each should give one problem, starting "Record 1: " and "Record 2: ". The problems are:\n  ${odd.problems.join('\n  ')}`,
  )
})

test('22.2 main.ts reports the import', () => {
  const { lines, stderr, status } = run(dir, 'src/main.ts')
  mark(status === 0, `node src/main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Imported 3 landmarks.', `The first line main.ts prints is "${lines[0]}".`)
})
