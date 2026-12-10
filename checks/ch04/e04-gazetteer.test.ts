import { inspect, isDeepStrictEqual } from 'node:util'
import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch04/e04-gazetteer'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })

const make = () => [
  { name: 'Lantern Quay', kind: 'settlement', elevation: 4 },
  { name: 'Mount Corrin', kind: 'peak', elevation: 2914 },
  { name: 'Harrow Pike', kind: 'peak', elevation: 2451 },
  { name: 'Wenlow Pass', kind: 'pass', elevation: 1873 },
  { name: 'Fellmouth', kind: 'settlement', elevation: 820 },
  { name: 'Lake Sedge', kind: 'lake', elevation: 312 },
  { name: 'Tamsin', kind: 'settlement', elevation: 145 },
]

test('4.4 namesByKind lists the names under each kind', async () => {
  const namesByKind = exported(await load(dir, 'groups.js'), 'namesByKind', 'groups.js')
  const got = namesByKind(make())
  mark(typeof got === 'object' && got !== null && !Array.isArray(got), `namesByKind should return an object with a property for each kind, and it returned ${Array.isArray(got) ? 'an array' : show(got)}.`)
  const want: Record<string, string[]> = {
    settlement: ['Lantern Quay', 'Fellmouth', 'Tamsin'],
    peak: ['Mount Corrin', 'Harrow Pike'],
    pass: ['Wenlow Pass'],
    lake: ['Lake Sedge'],
  }
  const kinds = Object.keys(got).sort()
  mark(
    isDeepStrictEqual(kinds, ['lake', 'pass', 'peak', 'settlement']),
    `The result should have one property for each kind that occurs: lake, pass, peak and settlement. Its properties are: ${kinds.join(', ') || '(none)'}.`,
  )
  for (const kind of Object.keys(want)) {
    const first = got[kind]?.[0]
    mark(
      !(typeof first === 'object' && first !== null),
      `Under '${kind}' there are whole landmarks, and the gazetteer wants only their names. Object.groupBy gives the groups of landmarks: map each group to its names.`,
    )
    mark(isDeepStrictEqual(got[kind], want[kind]), `Under '${kind}' the names should be ${show(want[kind])}, in the order they have in the archive, and they are ${show(got[kind])}.`)
  }
})

test('4.4 namesByKind works for any archive, and leaves it alone', async () => {
  const namesByKind = exported(await load(dir, 'groups.js'), 'namesByKind', 'groups.js')
  const empty = namesByKind([])
  mark(typeof empty === 'object' && empty !== null && !Array.isArray(empty) && Object.keys(empty).length === 0, `namesByKind([]) should return an object with no properties, and it returned ${show(empty)}.`)

  const archive = [
    { name: 'Tamsin Forest', kind: 'forest' },
    { name: 'Greywater', kind: 'river' },
    { name: 'Ashen Wood', kind: 'forest' },
  ]
  const got = namesByKind(archive)
  mark(
    typeof got === 'object' && got !== null && isDeepStrictEqual(Object.keys(got).sort(), ['forest', 'river']) && isDeepStrictEqual(got.forest, ['Tamsin Forest', 'Ashen Wood']) && isDeepStrictEqual(got.river, ['Greywater']),
    `For an archive of two forests and a river, the result should be { forest: [ 'Tamsin Forest', 'Ashen Wood' ], river: [ 'Greywater' ] }, and it is ${show(got)}. The kinds come from the landmarks: none of them should be written into the function.`,
  )
  mark(
    isDeepStrictEqual(archive, [
      { name: 'Tamsin Forest', kind: 'forest' },
      { name: 'Greywater', kind: 'river' },
      { name: 'Ashen Wood', kind: 'forest' },
    ]),
    'namesByKind changed the archive it was given.',
  )
})
