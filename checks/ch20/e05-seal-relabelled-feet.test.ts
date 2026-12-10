import { test } from 'vitest'
import { exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch20/e05-seal-relabelled-feet'

test('20.5 the signatures are as the party wrote them', () => {
  probe(dir, {
    'probe.ts': `import { atlasHeight, toMetres } from './src/heights.ts'
import { feet, metres, type Feet, type Metres } from './src/units.ts'
const corrin: Metres = toMetres(feet(9560))
const harrow: Metres = atlasHeight('harrow')
// @ts-expect-error toMetres converts feet, not metres
toMetres(metres(2914))
// @ts-expect-error toMetres converts feet, not plain numbers
toMetres(9560)
// @ts-expect-error the ledger has no Lake Sedge
atlasHeight('sedge')
type _toMetres = Expect<Equal<typeof toMetres, (height: Feet) => Metres>>
`,
  })
})

test('20.5 toMetres changes the number, not only the label', async () => {
  const heights = await load(dir, 'src/heights.ts')
  const toMetres = exported(heights, 'toMetres', 'src/heights.ts')
  const atlasHeight = exported(heights, 'atlasHeight', 'src/heights.ts')
  const corrin = toMetres(9560)
  mark(corrin !== 9560, 'toMetres(feet(9560)) returns 9560. The label on the number changed from feet to metres, and the number did not.')
  mark(Math.abs(corrin - 2913.888) < 0.001, `toMetres(feet(9560)) should be 2913.888, and it is ${corrin}. A foot is 0.3048 metres.`)
  for (const [id, want] of [['harrow', 2450.897], ['wenlow', 1872.996]] as const) {
    const got = atlasHeight(id)
    mark(Math.abs(got - want) < 0.001, `atlasHeight('${id}') should be ${want}, and it is ${got}.`)
  }
})
