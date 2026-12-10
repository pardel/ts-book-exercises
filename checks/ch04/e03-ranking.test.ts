import { inspect, isDeepStrictEqual } from 'node:util'
import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch04/e03-ranking'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })

const make = () => [
  { name: 'Stane Fell', elevation: 1200 },
  { name: 'Carrow Knoll', elevation: 900 },
  { name: 'Mount Corrin', elevation: 2914 },
  { name: 'Brant Tor', elevation: 1200 },
  { name: 'Harrow Pike', elevation: 2451 },
  { name: 'Lantern Quay', elevation: 4 },
  { name: 'Aldmoor', elevation: 1200 },
]
const names = (list: any[]) => list.map((landmark) => landmark?.name)
const line = (list: any[]) => list.map((landmark) => `${landmark?.name} (${landmark?.elevation})`).join(', ')

test('4.3 ranking puts the highest first', async () => {
  const ranking = exported(await load(dir, 'ranking.js'), 'ranking', 'ranking.js')
  const ranked = ranking(make())
  mark(Array.isArray(ranked), `ranking should return an array of landmarks, and it returned ${show(ranked)}.`)
  mark(ranked.length === 7, `ranking should return all 7 landmarks, and it returned ${ranked.length}.`)
  const heights = ranked.map((landmark: any) => landmark?.elevation)
  mark(
    isDeepStrictEqual(heights, [2914, 2451, 1200, 1200, 1200, 900, 4]),
    `The elevations should run from highest to lowest: 2914, 2451, 1200, 1200, 1200, 900, 4. They run: ${heights.join(', ')}. A comparator that returns b.elevation - a.elevation puts the higher one first. (With no comparator, sort compares the landmarks as text.)`,
  )
})

test('4.3 landmarks of the same elevation are in alphabetical order', async () => {
  const ranking = exported(await load(dir, 'ranking.js'), 'ranking', 'ranking.js')
  const ranked = ranking(make())
  mark(Array.isArray(ranked), `ranking should return an array of landmarks, and it returned ${show(ranked)}.`)
  const want = ['Mount Corrin', 'Harrow Pike', 'Aldmoor', 'Brant Tor', 'Stane Fell', 'Carrow Knoll', 'Lantern Quay']
  mark(
    isDeepStrictEqual(names(ranked), want),
    `Three landmarks are at 1200 m, and they should be in the order Aldmoor, Brant Tor, Stane Fell. The ranking is:\n  ${line(ranked)}\nWhen the elevations are equal, the comparator should return a.name.localeCompare(b.name).`,
  )
})

test('4.3 ranking leaves the archive in the order it was in', async () => {
  const ranking = exported(await load(dir, 'ranking.js'), 'ranking', 'ranking.js')
  const archive = make()
  const ranked = ranking(archive)
  mark(
    isDeepStrictEqual(names(archive), names(make())),
    `ranking changed the order of the array it was given, which is now:\n  ${line(archive)}\nsort sorts the array it is called on. toSorted returns a sorted copy and leaves the original alone.`,
  )
  mark(ranked !== archive, 'ranking returned the array it was given. Return a sorted copy: toSorted makes one.')
})
