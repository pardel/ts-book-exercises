import { inspect } from 'node:util'
import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch02/e04-seal-same-place'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })

test('2.4 a position worked out from the 1887 notes agrees with the same position typed in', async () => {
  const module = await load(dir, 'resurvey.js')
  const fromNotes = exported(module, 'fromNotes', 'resurvey.js')
  const samePlace = exported(module, 'samePlace', 'resurvey.js')
  const verdict = exported(module, 'verdict', 'resurvey.js')

  const east = fromNotes(78.9, 2.6)
  const north = fromNotes(55.3, 2.8)
  mark(
    samePlace(east, north, 81.5, 58.1) === true,
    `Wenlow Pass is still reported as moved. 55.3 + 2.8 is ${55.3 + 2.8} in floating point, which is not === 58.1. Compare the size of the difference with the tolerance instead. (Number.EPSILON is far too small a tolerance for this: the Guild's is 0.001 km.)`,
  )
  mark(samePlace(52.7 - 12.6, 44.9 + 7.3, 40.1, 52.2) === true, 'Tamsin, worked out from Lake Sedge (52.7 - 12.6, 44.9 + 7.3), should be in the same place as (40.1, 52.2).')
  mark(samePlace(81.5, 58.1, 81.5, 58.1) === true, 'Two identical positions should be the same place.')
  mark(samePlace(81.5, 58.1, 81.5004, 58.0996) === true, 'Two positions 0.4 m apart on each axis are within the tolerance of a metre, and should be the same place.')
  const got = verdict('Wenlow Pass', east, north, 81.5, 58.1)
  mark(got === 'Wenlow Pass: unmoved', `verdict for Wenlow Pass should be "Wenlow Pass: unmoved", and it is ${show(got)}.`)
})

test('2.4 a landmark that really has moved is still reported', async () => {
  const module = await load(dir, 'resurvey.js')
  const samePlace = exported(module, 'samePlace', 'resurvey.js')
  const verdict = exported(module, 'verdict', 'resurvey.js')

  // Moved on both axes: only the sign of the difference can hide these.
  const sign = 'If you subtract one position from the other, the difference can be negative, and a negative number is smaller than any tolerance: Math.abs drops the sign.'
  mark(samePlace(81.5, 58.1, 81.9, 58.5) === false, `A landmark 400 m further east and 400 m further north in 1994 is reported as unmoved. ${sign}`)
  mark(samePlace(81.5, 58.1, 81.1, 57.7) === false, `A landmark 400 m further west and 400 m further south in 1994 is reported as unmoved. ${sign}`)
  // Moved on one axis only.
  const both = 'East and north both have to be within the tolerance: one of them is not enough.'
  mark(samePlace(81.5, 58.1, 81.9, 58.1) === false, `A landmark 400 m further east in 1994, and no further north, is reported as unmoved. ${both}`)
  mark(samePlace(81.5, 58.1, 81.1, 58.1) === false, `A landmark 400 m further west in 1994, and no further north, is reported as unmoved. ${both}`)
  mark(samePlace(81.5, 58.1, 81.5, 58.5) === false, `A landmark 400 m further north in 1994, and no further east, is reported as unmoved. ${both}`)
  mark(samePlace(81.5, 58.1, 81.5, 57.7) === false, `A landmark 400 m further south in 1994, and no further east, is reported as unmoved. ${both}`)
  mark(samePlace(81.5, 58.1, 81.503, 58.1) === false, 'A landmark 3 m further east is reported as unmoved. The tolerance is one metre: 0.001 km.')
  const got = verdict('Fellmouth', 70.2, 50, 70.6, 50)
  mark(got === 'Fellmouth: MOVED SINCE 1887', `verdict for a landmark 400 m away should be "Fellmouth: MOVED SINCE 1887", and it is ${show(got)}.`)
})

test('2.4 the comparison measures the difference, rather than comparing rounded values', async () => {
  const samePlace = exported(await load(dir, 'resurvey.js'), 'samePlace', 'resurvey.js')
  for (const [a, b] of [
    [81.4499999, 81.4500001],
    [81.4504999, 81.4505001],
  ]) {
    mark(
      samePlace(a, 58.1, b, 58.1) === true && samePlace(81.5, a, 81.5, b) === true,
      `Two positions a fifth of a millimetre apart (${a} and ${b}) are reported as different places, and they are well within a metre of each other. Compare Math.abs(a - b) with the tolerance. (Rounding both and comparing the results is not the same thing: two values on either side of a rounding boundary still differ.)`,
    )
  }
})
