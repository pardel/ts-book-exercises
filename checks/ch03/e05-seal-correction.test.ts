import { inspect, isDeepStrictEqual } from 'node:util'
import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch03/e05-seal-correction'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })

const make = () => ({
  id: 'corrin',
  name: 'Mount Corrin',
  position: { east: 86.5, north: 60.7 },
  surveyed: 1887,
  sources: ['field book 12'],
})
const correction = { east: 86.2, north: 61, year: 1994, source: 'aerial survey' }

test('3.5 the corrected record has the correction', async () => {
  const correct = exported(await load(dir, 'corrections.js'), 'correct', 'corrections.js')
  const corrected = correct(make(), correction)
  const want = {
    id: 'corrin',
    name: 'Mount Corrin',
    position: { east: 86.2, north: 61 },
    surveyed: 1994,
    sources: ['field book 12', 'aerial survey'],
  }
  mark(isDeepStrictEqual(corrected, want), `The corrected record should be\n  ${show(want)}\nand it is\n  ${show(corrected)}`)
})

test('3.5 the original record is as it was first surveyed', async () => {
  const correct = exported(await load(dir, 'corrections.js'), 'correct', 'corrections.js')
  const original = make()
  const corrected = correct(original, correction)
  mark(corrected !== original, 'correct returned the record it was given. It should return a copy.')
  mark(
    isDeepStrictEqual(original.position, { east: 86.5, north: 60.7 }),
    `The 1887 record's position has changed to ${show(original.position)}. The copy and the original share one position object: spread copies the first level only.`,
  )
  mark(
    isDeepStrictEqual(original.sources, ['field book 12']),
    `The 1887 record's sources are now ${show(original.sources)}. The copy and the original share one sources array, so a push through either shows in both.`,
  )
  mark(isDeepStrictEqual(original, make()), `The 1887 record has changed. It is now ${show(original)}.`)
  mark(corrected.position !== original.position, 'The corrected record and the original still share one position object, so the next edit to either will change both.')
  mark(corrected.sources !== original.sources, 'The corrected record and the original still share one sources array, so the next push to either will show in both.')
})
