import { inspect, isDeepStrictEqual } from 'node:util'
import { test } from 'vitest'
import { describe, exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch04/e02-kind-figures'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })

const make = () => [
  { id: 'quay', name: 'Lantern Quay', kind: 'settlement', elevation: 4 },
  { id: 'corrin', name: 'Mount Corrin', kind: 'peak', elevation: 2914 },
  { id: 'harrow', name: 'Harrow Pike', kind: 'peak', elevation: 2451 },
  { id: 'wenlow', name: 'Wenlow Pass', kind: 'pass', elevation: 1873 },
  { id: 'fellmouth', name: 'Fellmouth', kind: 'settlement', elevation: 820 },
  { id: 'sedge', name: 'Lake Sedge', kind: 'lake', elevation: 312 },
  { id: 'tamsin', name: 'Tamsin', kind: 'settlement', elevation: 145 },
  { id: 'greymouth', name: 'Greywater Mouth', kind: 'coast', elevation: 0 },
  { id: 'ashby', name: 'Ashby Cross', kind: 'settlement', elevation: 610 },
]

test('4.2 summarise gives the figures for one kind', async () => {
  const summarise = exported(await load(dir, 'stats.js'), 'summarise', 'stats.js')
  const cases: Array<[string, { count: number; names: string[]; highest: number; mean: number }, string]> = [
    ['peak', { count: 2, names: ['Mount Corrin', 'Harrow Pike'], highest: 2914, mean: 2683 }, 'The total is 5365 and the count is 2, so the mean is 2682.5, which rounds to 2683.'],
    ['settlement', { count: 4, names: ['Lantern Quay', 'Fellmouth', 'Tamsin', 'Ashby Cross'], highest: 820, mean: 395 }, 'The total is 1579 and the count is 4, so the mean is 394.75, which rounds to 395.'],
    ['lake', { count: 1, names: ['Lake Sedge'], highest: 312, mean: 312 }, 'One landmark is its own mean.'],
    ['coast', { count: 1, names: ['Greywater Mouth'], highest: 0, mean: 0 }, 'An elevation of 0 is a measurement, not a missing one.'],
  ]
  for (const [kind, want, meanWhy] of cases) {
    const got = summarise(make(), kind)
    // The check's archive is not the one in archive.js: here Greywater Mouth is the only coast.
    const call = kind === 'coast' ? `summarise(landmarks, 'coast'), for an archive whose only coast is Greywater Mouth at 0 m,` : `summarise(landmarks, '${kind}')`
    mark(typeof got === 'object' && got !== null, `${call} should return an object, and it returned ${show(got)}.`)
    mark(got.count === want.count, `${call} should have count: ${want.count}, and it has count: ${show(got.count)}. filter picks the landmarks whose kind matches, and the count is how many it picked.`)
    mark(
      isDeepStrictEqual(got.names, want.names),
      `${call} should have names: ${show(want.names)}, in the order they have in the archive, and it has names: ${show(got.names)}.`,
    )
    mark(
      got.highest === want.highest,
      `${call} should have highest: ${want.highest}, and it has highest: ${show(got.highest)}.${want.highest === 0 ? ' An elevation of 0 is a measurement, not a missing one: only a kind with no landmarks has a highest of null.' : ''}`,
    )
    mark(got.mean === want.mean, `${call} should have mean: ${want.mean}, and it has mean: ${show(got.mean)}. ${meanWhy}`)
    mark(isDeepStrictEqual(got, want), `${call}\n  should return ${show(want)}\n  and it returns ${show(got)}`)
  }
})

test('4.2 summarise copes with a kind that has no landmarks', async () => {
  const summarise = exported(await load(dir, 'stats.js'), 'summarise', 'stats.js')
  let got: any
  try {
    got = summarise(make(), 'forest')
  } catch (error) {
    mark(false, `summarise(landmarks, 'forest') threw ${describe(error)}. No landmark is a forest, so the array it works on is empty. reduce needs a starting value to cope with an empty array.`)
  }
  mark(typeof got === 'object' && got !== null, `summarise(landmarks, 'forest') should return an object, and it returned ${show(got)}.`)
  mark(got.count === 0 && isDeepStrictEqual(got.names, []), `With no forests, count should be 0 and names should be [], and they are ${show(got.count)} and ${show(got.names)}.`)
  mark(!(typeof got.mean === 'number' && Number.isNaN(got.mean)), 'With no forests, the mean is NaN: the total is 0 and the count is 0, and 0 / 0 is NaN. Check for an empty selection first, and return null.')
  mark(got.highest !== -Infinity, 'With no forests, highest is -Infinity, which is what Math.max gives when it has no numbers. Check for an empty selection first, and return null.')
  const want = { count: 0, names: [], highest: null, mean: null }
  mark(isDeepStrictEqual(got, want), `summarise(landmarks, 'forest')\n  should return ${show(want)}\n  and it returns ${show(got)}`)
})

test('4.2 summarise leaves the archive as it found it', async () => {
  const summarise = exported(await load(dir, 'stats.js'), 'summarise', 'stats.js')
  const landmarks = make()
  summarise(landmarks, 'settlement')
  mark(isDeepStrictEqual(landmarks, make()), 'summarise changed the array of landmarks it was given, or put it in a different order. filter, map and reduce do not change an array; sort does.')
})
