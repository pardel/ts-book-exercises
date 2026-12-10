import { test } from 'vitest'
import { compiles, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch21/e03-plugin-symbols'

// The map room's atlas.ts. The checks put it back before they run tsc, so
// the symbol has to be added from symbols.ts.
const atlas = `export interface Landmark {
  name: string
  kind: 'peak' | 'lake' | 'settlement'
}

export const landmarks: Landmark[] = [
  { name: 'Mount Corrin', kind: 'peak' },
  { name: 'Lake Sedge', kind: 'lake' },
  { name: 'Tamsin', kind: 'settlement' },
]
`

test('21.3 tsc finds no errors, with atlas.ts as the map room wrote it', () => {
  compiles(dir, { files: { 'atlas.ts': atlas } })
})

test('21.3 every Landmark may have a symbol, and it is text', () => {
  probe(
    dir,
    {
      'probe.ts': `import './symbols.ts'
import type { Landmark } from './atlas.ts'
const tamsin: Landmark = { name: 'Tamsin', kind: 'settlement' }
const corrin: Landmark = { name: 'Mount Corrin', kind: 'peak', symbol: '▲' }
const drawn: string | undefined = corrin.symbol
// @ts-expect-error a symbol is text
const wrong: Landmark = { name: 'Lake Sedge', kind: 'lake', symbol: 7 }
// @ts-expect-error a landmark still needs a name
const nameless: Landmark = { kind: 'lake', symbol: '≈' }
type _symbol = Expect<Equal<Landmark['symbol'], string | undefined>>
`,
    },
    { files: { 'atlas.ts': atlas } },
  )
})

test('21.3 the plugin still draws the legend', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  const want = ['▲ Mount Corrin', '≈ Lake Sedge', '● Tamsin']
  mark(lines.join('\n') === want.join('\n'), `main.ts should print\n  ${want.join('\n  ')}\nand it prints\n  ${lines.join('\n  ')}`)
})
