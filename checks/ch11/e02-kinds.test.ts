import { test } from 'vitest'
import { code, compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch11/e02-kinds'

test('11.2 tsc finds no errors', () => {
  compiles(dir)
})

test('11.2 a Kind is one of the seven names, and nothing else', () => {
  probe(dir, {
    'probe.ts': `import { corrin, isHighGround, kinds, legend, type Kind } from './kinds.ts'
const peak: Kind = 'peak'
const forest: Kind = kinds[6]
const high: boolean = isHighGround(corrin.kind)
const text: string = legend()
// @ts-expect-error the Guild does not recognise volcanoes
const volcano: Kind = 'volcano'
// @ts-expect-error a kind is one of the seven names exactly, and 'Peak' is not one
isHighGround('Peak')
// @ts-expect-error the list of kinds cannot be added to
kinds.push('volcano')
// @ts-expect-error there are seven kinds, so there is no eighth
kinds[7]
// @ts-expect-error Mount Corrin's record does not change
corrin.elevation = 2915
type _kind = Expect<Equal<Kind, 'peak' | 'pass' | 'lake' | 'river' | 'settlement' | 'coast' | 'forest'>>
type _kinds = Expect<Equal<typeof kinds, readonly ['peak', 'pass', 'lake', 'river', 'settlement', 'coast', 'forest']>>
type _corrin = Expect<Equal<typeof corrin.kind, 'peak'>>
`,
  })
})

test('11.2 the seven names are written once', () => {
  const text = code(dir, 'kinds.ts')
  const times = (text.match(/(['"`])settlement\1/g) ?? []).length
  mark(times === 1, `'settlement' is written ${times} times in kinds.ts. Derive Kind from the kinds array with (typeof kinds)[number], so that a new kind is added in one place.`)
})

test('11.2 the list and the functions still work', async () => {
  const module = await load(dir, 'kinds.ts')
  const legend = exported(module, 'legend', 'kinds.ts')
  const isHighGround = exported(module, 'isHighGround', 'kinds.ts')
  mark(Array.isArray(module.kinds) && module.kinds.length === 7, 'kinds should still be an array of the seven kinds.')
  mark(legend() === 'peak, pass, lake, river, settlement, coast, forest', `legend() gives "${legend()}".`)
  mark(isHighGround('pass') === true && isHighGround('lake') === false, 'isHighGround should be true for a pass and false for a lake.')
  mark(module.corrinIsHighGround === true, 'corrinIsHighGround should be true: Mount Corrin is a peak.')
})
