import { test } from 'vitest'
import { compiles, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch12/e05-seal-coastal-facts'

test('12.5 tsc finds no errors', () => {
  compiles(dir)
})

test('12.5 a Landmark has the properties it lists, and no others', () => {
  probe(dir, {
    'probe.ts': `import { coast, describe, type Landmark } from './landmarks.ts'
import { pilotNote } from './pilot.ts'
const head: Landmark = { id: 'saltreach', name: 'Saltreach Head', elevation: 38, light: 'two flashes every 10 s' }
const mouth: Landmark = { id: 'greymouth', name: 'Greywater Mouth', elevation: 0, tidalRange: 4.2 }
const inland: Landmark = { id: 'tamsin', name: 'Tamsin', elevation: 145 }
const range: number | undefined = mouth.tidalRange
const light: string | undefined = head.light
const line: string = describe(coast[0])
const note: string = pilotNote(mouth)
// @ts-expect-error a misspelt property must not be readable: this is what printed "undefined m"
head.elevaton
// @ts-expect-error a misspelt property must not be accepted in a literal either
const slip: Landmark = { id: 'x', name: 'X', elevation: 1, tidalRnage: 4.2 }
// @ts-expect-error a fact nobody has listed is not a property of a Landmark
head.depth
// @ts-expect-error a tidal range is a number of metres
const wide: Landmark = { id: 'x', name: 'X', elevation: 1, tidalRange: '4.2 m' }
// @ts-expect-error a light is described in text
const lit: Landmark = { id: 'x', name: 'X', elevation: 1, light: 10 }
// @ts-expect-error a landmark still needs its elevation
const flat: Landmark = { id: 'x', name: 'X' }
// @ts-expect-error the id is still readonly
head.id = 'other'
type _range = Expect<Equal<Landmark['tidalRange'], number | undefined>>
type _light = Expect<Equal<Landmark['light'], string | undefined>>
type _elevation = Expect<Equal<Landmark['elevation'], number>>
`,
  })
})

test('12.5 the pilot notes give heights and tides', () => {
  const { lines, stderr, status } = run(dir, 'pilot.ts')
  mark(status === 0, `node pilot.ts stopped with an error:\n${stderr}`)
  mark(!lines.some((line) => line.includes('undefined')), `The pilot notes still say "undefined":\n${lines.join('\n')}`)
  mark(lines[0] === 'Saltreach Head: 38 m above the sea, no tide recorded', `The first pilot note should be "Saltreach Head: 38 m above the sea, no tide recorded", and it is "${lines[0]}".`)
  mark(lines[1] === 'Greywater Mouth: 0 m above the sea, tidal range 4.2 m', `The second pilot note should be "Greywater Mouth: 0 m above the sea, tidal range 4.2 m", and it is "${lines[1]}".`)
})
