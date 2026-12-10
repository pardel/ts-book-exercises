import { inspect, isDeepStrictEqual } from 'node:util'
import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch04/e05-seal-climbing-register'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })

const thisSeason = () => [
  { name: 'Mount Corrin', elevation: 2914 },
  { name: 'Harrow Pike', elevation: 2451 },
  { name: 'Kell Crag', elevation: 1640 },
  { name: 'Stane Fell', elevation: 1200 },
  { name: 'Carrow Knoll', elevation: 900 },
]

test('4.5 the register puts 900 m below 1200 m', async () => {
  const module = await load(dir, 'register.js')
  const heightsInOrder = exported(module, 'heightsInOrder', 'register.js')
  const lowest = exported(module, 'lowest', 'register.js')
  const highest = exported(module, 'highest', 'register.js')
  const heading = exported(module, 'heading', 'register.js')

  const heights = heightsInOrder(thisSeason())
  mark(Array.isArray(heights), `heightsInOrder should return an array of heights, and it returned ${show(heights)}.`)
  mark(
    !isDeepStrictEqual(heights, [1200, 1640, 2451, 2914, 900]),
    'The heights are still 1200, 1640, 2451, 2914, 900. With no comparator, sort compares the numbers as text, and the text 900 comes after the text 2914, because 9 comes after 2.',
  )
  mark(
    !isDeepStrictEqual(heights, [2914, 2451, 1640, 1200, 900]),
    'The heights come out highest first: 2914, 2451, 1640, 1200, 900. The register wants the lowest first. A comparator returns a number: a - b sorts upwards, and b - a sorts downwards. (One that returns true or false does not sort at all.)',
  )
  mark(heights.every((height: unknown) => typeof height === 'number'), `The heights should still be numbers, and heightsInOrder returned ${show(heights)}.`)
  mark(isDeepStrictEqual(heights, [900, 1200, 1640, 2451, 2914]), `The heights should be 900, 1200, 1640, 2451, 2914, and they are ${heights.join(', ')}.`)
  mark(lowest(thisSeason()) === 900, `The lowest summit is 900 m, and lowest returns ${lowest(thisSeason())}.`)
  mark(highest(thisSeason()) === 2914, `The highest summit is 2914 m, and highest returns ${highest(thisSeason())}.`)
  const want = '5 summits, from 900 m to 2914 m'
  mark(heading(thisSeason()) === want, `The heading should be "${want}", and it is "${heading(thisSeason())}".`)
})

test('4.5 the order is right for heights of any length', async () => {
  const heightsInOrder = exported(await load(dir, 'register.js'), 'heightsInOrder', 'register.js')
  const mixed = [{ elevation: 85 }, { elevation: 1200 }, { elevation: 610 }, { elevation: 9 }, { elevation: 10450 }, { elevation: 2914 }]
  const got = heightsInOrder(mixed)
  mark(Array.isArray(got), `heightsInOrder should return an array of heights, and it returned ${show(got)}.`)
  mark(got.every((height: unknown) => typeof height === 'number'), `The heights should still be numbers, and heightsInOrder returned ${show(got)}.`)
  mark(isDeepStrictEqual(got, [9, 85, 610, 1200, 2914, 10450]), `For summits of 85, 1200, 610, 9, 10450 and 2914 m, the heights in order should be 9, 85, 610, 1200, 2914, 10450. They are ${got.join(', ')}.`)
})

test('4.5 the summits themselves stay in the order they were given', async () => {
  const heightsInOrder = exported(await load(dir, 'register.js'), 'heightsInOrder', 'register.js')
  const summits = thisSeason()
  heightsInOrder(summits)
  mark(
    isDeepStrictEqual(summits, thisSeason()),
    'heightsInOrder changed the order of the summits it was given. Sort the array of heights that map made, which belongs to this function, and not the array of summits, which belongs to the caller.',
  )
})
