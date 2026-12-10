import { inspect, isDeepStrictEqual } from 'node:util'
import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch03/e03-index-cards'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })

test('3.3 card flattens a record', async () => {
  const card = exported(await load(dir, 'card.js'), 'card', 'card.js')
  const corrin = { names: ['Mount Corrin', 'Old Corrie', 'The Sentinel'], kind: 'peak', position: { east: 86.2, north: 61 } }
  const got = card(corrin)
  mark(typeof got === 'object' && got !== null, `card should return an object, and it returned ${show(got)}.`)
  mark(got.name === 'Mount Corrin', `The card's name should be the first of the names, 'Mount Corrin', and it is ${show(got.name)}.`)
  mark(
    isDeepStrictEqual(got.aliases, ['Old Corrie', 'The Sentinel']),
    `The card's aliases should be the names after the first, [ 'Old Corrie', 'The Sentinel' ], and they are ${show(got.aliases)}. A rest element, [first, ...others], collects them.`,
  )
  mark(got.east === 86.2 && got.north === 61, `The card should have east: 86.2 and north: 61 as properties of its own, and it has east: ${show(got.east)}, north: ${show(got.north)}.`)
  const want = { name: 'Mount Corrin', aliases: ['Old Corrie', 'The Sentinel'], kind: 'peak', east: 86.2, north: 61 }
  mark(isDeepStrictEqual(got, want), `The card for Mount Corrin should be\n  ${show(want)}\nand it is\n  ${show(got)}`)
})

test('3.3 a landmark with one name, and a record with no kind', async () => {
  const card = exported(await load(dir, 'card.js'), 'card', 'card.js')
  const sedge = card({ names: ['Lake Sedge'], kind: 'lake', position: { east: 52.7, north: 44.9 } })
  const wantSedge = { name: 'Lake Sedge', aliases: [], kind: 'lake', east: 52.7, north: 44.9 }
  mark(isDeepStrictEqual(sedge, wantSedge), `The card for a landmark with one name should have aliases: []. It should be\n  ${show(wantSedge)}\nand it is\n  ${show(sedge)}`)

  const ashby = card({ names: ['Ashby Cross', 'The Crossing'], position: { east: 120.4, north: 37.8 } })
  mark(ashby.kind === 'unsurveyed', `A record with no kind should get kind: 'unsurveyed', and the card's kind is ${show(ashby.kind)}. A default in the pattern does this: { kind = 'unsurveyed' }.`)
  const wantAshby = { name: 'Ashby Cross', aliases: ['The Crossing'], kind: 'unsurveyed', east: 120.4, north: 37.8 }
  mark(isDeepStrictEqual(ashby, wantAshby), `The card for a record with no kind should be\n  ${show(wantAshby)}\nand it is\n  ${show(ashby)}`)
})

test('3.3 card does not change the record', async () => {
  const card = exported(await load(dir, 'card.js'), 'card', 'card.js')
  const record = { names: ['Harrow Pike', 'The Harrow'], kind: 'peak', position: { east: 78.9, north: 55.3 } }
  const got = card(record)
  mark(
    isDeepStrictEqual(record, { names: ['Harrow Pike', 'The Harrow'], kind: 'peak', position: { east: 78.9, north: 55.3 } }),
    `card changed the record it was given, which is now ${show(record)}. shift() and splice() take items out of the original array: destructuring, or slice(), reads them without removing them.`,
  )
  mark(isDeepStrictEqual(got?.aliases, ['The Harrow']), `The card's aliases should be [ 'The Harrow' ], and they are ${show(got?.aliases)}.`)
})
