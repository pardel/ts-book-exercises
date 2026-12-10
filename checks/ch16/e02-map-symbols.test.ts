import { test } from 'vitest'
import { compiles, load, mark, probe, run, source, typecheck } from '../support/survey.ts'

const dir = 'exercises/ch16/e02-map-symbols'

test('16.2 tsc finds no errors', () => {
  compiles(dir)
})

test('16.2 the table keeps its literal types, and MapSymbol is read off it', () => {
  probe(dir, {
    'probe.ts': `import type { Kind } from './kinds.ts'
import { symbolFor, symbols, type MapSymbol } from './symbols.ts'
type _peak = Expect<Equal<typeof symbols.peak, '▲'>>
type _river = Expect<Equal<typeof symbols.river, '≈'>>
type _forest = Expect<Equal<typeof symbols.forest, '♣'>>
type _keys = Expect<Equal<keyof typeof symbols, Kind>>
type _symbol = Expect<Equal<MapSymbol, '▲' | ')(' | '◯' | '≈' | '■' | '~' | '♣'>>
type _symbolFor = Expect<Equal<ReturnType<typeof symbolFor>, MapSymbol>>
const lake: MapSymbol = symbolFor('lake')
// @ts-expect-error the table has no symbol for a swamp
symbols.swamp
// @ts-expect-error the misspelling should be gone
symbols.forrest
// @ts-expect-error a swamp is not a kind of landmark
symbolFor('swamp')
// @ts-expect-error a question mark is not one of the map's symbols
const unknown: MapSymbol = '?'
`,
  })
})

test('16.2 a kind with no symbol does not compile', () => {
  const kinds = source(dir, 'kinds.ts')
  mark(kinds.includes("| 'forest'"), 'Leave kinds.ts as it was: the list of kinds is right, and the table has to match it.')
  const { diagnostics } = typecheck(dir, { files: { 'kinds.ts': kinds.replace("| 'forest'", "| 'forest' | 'glacier'") } })
  const found = diagnostics.filter((d) => d.file === 'symbols.ts')
  mark(
    found.length > 0,
    "The check added a kind, 'glacier', to kinds.ts, in a copy. tsc should refuse symbols.ts until the table has a symbol for a glacier, and it finds nothing wrong: the table is not yet checked against Record<Kind, string>.",
  )
  // A table that is only `as const` is reported where it is used, in
  // symbolFor, not where the symbol has to be added. `satisfies` (or an
  // annotation) reports the table itself: a property is missing.
  mark(
    found.some((d) => d.code === 2741 || d.code === 1360 || d.message.includes('is missing')),
    `The check added a kind, 'glacier', to kinds.ts, in a copy. tsc should report the table, which has no glacier, and it reports something else:\n\n  symbols.ts:${found[0]?.line}  ${found[0]?.message}\n\nNothing checks the table itself yet: write satisfies Record<Kind, string> after it.`,
  )
})

test('16.2 MapSymbol follows the table when a symbol changes', () => {
  // Is MapSymbol read off the table, or written out a second time? Redraw
  // rivers in a copy of symbols.ts, and see whether the type follows.
  const original = source(dir, 'symbols.ts')
  const redrawn = original.replace(/(\briver\s*:\s*)(['"`])≈\2/g, '$1$2≋$2')
  if (redrawn === original) return // the table is written some other way, or has no river yet
  const { diagnostics } = typecheck(dir, {
    files: { 'symbols.ts': redrawn, 'probe.ts': `import type { MapSymbol } from './symbols.ts'\nexport const river: MapSymbol = '≋'\n` },
  })
  mark(
    !diagnostics.some((d) => d.file === 'probe.ts' && d.code === 2322),
    "The check redrew rivers as '≋' in the table, in a copy of symbols.ts. '≋' should then be a MapSymbol, and tsc says it is not: MapSymbol is written out by hand, not read off the table.",
  )
})

test('16.2 every kind has its symbol', async () => {
  const { symbolFor } = await load(dir, 'symbols.ts')
  const expected = { peak: '▲', pass: ')(', lake: '◯', river: '≈', settlement: '■', coast: '~', forest: '♣' }
  for (const [kind, symbol] of Object.entries(expected)) {
    mark(symbolFor(kind) === symbol, `symbolFor('${kind}') should be '${symbol}', and it is ${JSON.stringify(symbolFor(kind))}.`)
  }
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(!lines.some((line) => line.startsWith('undefined')), `The legend still has a kind with no symbol:\n${lines.join('\n')}`)
})
