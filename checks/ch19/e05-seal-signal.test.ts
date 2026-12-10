import { test } from 'vitest'
import { compiles, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch19/e05-seal-signal'

test('19.5 tsc finds no errors', () => {
  compiles(dir)
})

test('19.5 a listener takes the whole payload, whatever union it is', () => {
  probe(dir, {
    'probe.ts': `import { Signal, type Listener } from './signal.ts'
import type { Lake, Peak } from './terrain.ts'
type _union = Expect<Equal<Listener<Peak | Lake>, (payload: Peak | Lake) => void>>
type _flag = Expect<Equal<Listener<boolean>, (payload: boolean) => void>>
type _maybe = Expect<Equal<Listener<string | undefined>, (payload: string | undefined) => void>>
type _text = Expect<Equal<Listener<string>, (payload: string) => void>>
const quiet: Listener<undefined> = () => console.log('The atlas is open.')
// @ts-expect-error a signal with no payload has no text to give its listeners
const wantsText: Listener<undefined> = (name: string) => console.log(name.toUpperCase())
const added = new Signal<Peak | Lake>()
added.on((item) => console.log(item.name))
added.on((item: Peak | Lake) => console.log(item.kind))
// @ts-expect-error a listener that only understands peaks will be sent lakes as well
added.on((peak: Peak) => console.log(peak.elevation.toFixed(0)))
// @ts-expect-error the same goes for one that only understands lakes
added.on((lake: Lake) => console.log(lake.area))
const opened = new Signal()
opened.on(() => console.log('The atlas is open.'))
opened.emit(undefined)
const renamed = new Signal<string>()
renamed.on((name) => console.log(name.toUpperCase()))
// @ts-expect-error this signal carries text
renamed.emit(2914)
`,
  })
})

test('19.5 a signal still calls every listener with what was emitted', async () => {
  const module = await load(dir, 'signal.ts')
  mark(typeof module.Signal === 'function', 'signal.ts should still export the Signal class.')
  const signal = new module.Signal()
  const heard: string[] = []
  signal.on((payload: { name: string }) => heard.push(`first ${payload.name}`))
  signal.on((payload: { name: string }) => heard.push(`second ${payload.name}`))
  signal.emit({ name: 'Lake Sedge' })
  signal.emit({ name: 'Tamsin' })
  mark(
    heard.join(', ') === 'first Lake Sedge, second Lake Sedge, first Tamsin, second Tamsin',
    `Two listeners and two emits should give four calls, in order, and the listeners heard: ${heard.join(', ') || 'nothing'}.`,
  )
})

test('19.5 the printer in main.ts copes with a lake', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr.split('\n').slice(0, 6).join('\n')}`)
  mark(lines[0] === 'Mount Corrin: 2914 m', `The first line should be "Mount Corrin: 2914 m", and it is "${lines[0]}".`)
  mark(lines[1] === 'Lake Sedge: 41 km²', `The second line should be "Lake Sedge: 41 km²", and it is "${lines[1]}".`)
})
