import { test } from 'vitest'
import { compiles, describe, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch24/e05-seal-return-in-try'

test('24.5 tsc finds no errors', () => {
  compiles(dir)
})

test('24.5 the types are as they were', () => {
  probe(dir, {
    'probe.ts': `import { nightReport, readingsOrNone } from './src/night-report.ts'
import type { Reading } from './src/relay.ts'
type _readings = Expect<Equal<typeof readingsOrNone, (station: string) => Promise<Reading[]>>>
type _report = Expect<Equal<typeof nightReport, (stations: string[]) => Promise<string[]>>>
`,
  })
})

test('24.5 a station whose relay is up still gives its readings', async () => {
  const { readingsOrNone } = await load(dir, 'src/night-report.ts')
  const readings = await readingsOrNone('Skerry Deep')
  mark(
    JSON.stringify(readings) === '[{"station":"Skerry Deep","depth":214},{"station":"Skerry Deep","depth":188}]',
    `readingsOrNone('Skerry Deep') should resolve to its two readings, and it resolves to ${JSON.stringify(readings)}.`,
  )
})

test('24.5 a relay that is down gives no readings, not a rejection', async () => {
  const { readingsOrNone } = await load(dir, 'src/night-report.ts')
  let readings: unknown
  try {
    readings = await readingsOrNone('Holm Sound')
  } catch (error) {
    mark(
      false,
      `readingsOrNone('Holm Sound') rejects with "${describe(error)}". The rejection got past the try: by the time the promise rejected, the function had already returned it.`,
    )
  }
  mark(Array.isArray(readings) && readings.length === 0, `readingsOrNone('Holm Sound') should resolve to [], and it resolves to ${JSON.stringify(readings)}.`)
})

test('24.5 the night report lists every station', () => {
  const { lines, stderr, status } = run(dir, 'src/main.ts')
  mark(status === 0, `node src/main.ts stopped with an error:\n${stderr.split('\n').slice(0, 6).join('\n')}`)
  const expected = ['Skerry Deep: 214 m, 188 m', 'Holm Sound: no readings', 'Whale Reach: 341 m']
  mark(lines.join('\n') === expected.join('\n'), `The report should be:\n${expected.join('\n')}\n\nand it is:\n${lines.join('\n')}`)
})
