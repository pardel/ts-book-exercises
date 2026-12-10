import { test } from 'vitest'
import { compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch16/e04-seal-renumbered-enum'

/** Four sightings as the archive stored them before the change. */
const stored = JSON.stringify([
  { from: 'Wenlow Pass', to: 'Mount Corrin', heading: 1 },
  { from: 'Lantern Quay', to: 'Saltreach Head', heading: 0 },
  { from: 'Fellmouth', to: 'Lake Sedge', heading: 3 },
  { from: 'Lantern Quay', to: 'Greywater Mouth', heading: 2 },
])

test('16.4 tsc finds no errors', () => {
  compiles(dir)
})

test('16.4 the sightings already in the archive read as they did', async () => {
  const module = await load(dir, 'sightings.ts')
  const readSightings = exported(module, 'readSightings', 'sightings.ts')
  const describe = exported(module, 'describe', 'sightings.ts')
  const lines = readSightings(stored).map(describe)
  const expected = [
    'Mount Corrin is East of Wenlow Pass',
    'Saltreach Head is North of Lantern Quay',
    'Lake Sedge is West of Fellmouth',
    'Greywater Mouth is South of Lantern Quay',
  ]
  expected.forEach((line, index) => {
    const heading = JSON.parse(stored)[index].heading
    mark(lines[index] === line, `A sighting stored with heading ${heading} should read "${line}", and it reads "${lines[index]}".`)
  })
})

test('16.4 new sightings use the same numbers, and fog has one of its own', async () => {
  const module = await load(dir, 'sightings.ts')
  const { Heading } = module
  const describe = exported(module, 'describe', 'sightings.ts')
  mark(Heading && typeof Heading === 'object', 'sightings.ts should still export Heading.')
  for (const [name, number] of [['North', 0], ['East', 1], ['South', 2], ['West', 3]] as const) {
    mark(Heading[name] === number, `Heading.${name} should be ${number}, the number the archive has stored since 1998. It is ${JSON.stringify(Heading[name])}.`)
    const line = describe({ from: 'station A', to: 'Station B', heading: Heading[name] })
    mark(line === `Station B is ${name} of station A`, `A new sighting with Heading.${name} should read "Station B is ${name} of station A", and it reads "${line}".`)
  }
  mark('Unknown' in Heading, 'Keep Heading.Unknown: sightings taken in fog still need it.')
  mark(![0, 1, 2, 3].includes(Heading.Unknown), `Heading.Unknown is ${JSON.stringify(Heading.Unknown)}, a number the archive already uses for a direction. Give it a number that no stored sighting has.`)
  const fog = describe({ from: 'station A', to: 'Station B', heading: Heading.Unknown })
  mark(fog === 'Station B was sighted from station A', `A sighting with Heading.Unknown should read "Station B was sighted from station A", and it reads "${fog}".`)
})

test('16.4 Heading is still the type of a heading', () => {
  probe(dir, {
    'probe.ts': `import { describe, Heading, readSightings, type Sighting } from './sightings.ts'
const fog: Sighting = { from: 'Saltreach Head', to: 'Greywater Mouth', heading: Heading.Unknown }
const east: Sighting = { from: 'Wenlow Pass', to: 'Mount Corrin', heading: Heading.East }
const line: string = describe(east)
const list: Sighting[] = readSightings('[]')
// @ts-expect-error a heading is not text
const wrong: Sighting = { from: 'Wenlow Pass', to: 'Mount Corrin', heading: 'east' }
`,
  })
})
