import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch20/e02-event-names'

test('20.2 tsc finds no errors', () => {
  compiles(dir)
})

test('20.2 there are six event names, built from the kinds and the actions', () => {
  probe(dir, {
    'probe.ts': `import type { Action, AtlasEvent } from './src/events.ts'
const added: AtlasEvent = 'peak:added'
const removed: AtlasEvent = 'settlement:removed'
// @ts-expect-error 'renamed' is not an action
const action: Action = 'renamed'
// @ts-expect-error there is no kind called 'peek'
const misspelt: AtlasEvent = 'peek:added'
type _actions = Expect<Equal<Action, 'added' | 'removed'>>
type _events = Expect<Equal<AtlasEvent, 'peak:added' | 'peak:removed' | 'lake:added' | 'lake:removed' | 'settlement:added' | 'settlement:removed'>>
`,
  })
})

test('20.2 on accepts the six names and rejects misspellings', () => {
  probe(dir, {
    'probe.ts': `import { emit, on } from './src/events.ts'
on('peak:added', () => {})
on('lake:removed', () => {})
on('settlement:added', () => {})
// @ts-expect-error there is no kind called 'peek'
on('peek:added', () => {})
// @ts-expect-error the action is 'added', not 'add'
on('peak:add', () => {})
// @ts-expect-error the separator is a colon
on('peak-added', () => {})
// @ts-expect-error an event name has a kind and an action
on('added', () => {})
emit('added', { kind: 'peak', name: 'Harrow Pike', elevation: 2451 })
// @ts-expect-error emit takes an action, not any text
emit('add', { kind: 'peak', name: 'Harrow Pike', elevation: 2451 })
`,
  })
})

test('20.2 a handler is given the kind of landmark its event is about', () => {
  // What matters is what the handler's parameter can be used as, not how
  // its type is written: Extract, an intersection and a lookup all pass.
  probe(dir, {
    'probe.ts': `import { on } from './src/events.ts'
import type { Lake, Peak, Settlement } from './src/landmarks.ts'
on('peak:added', (peak) => {
  const asPeak: Peak = peak
  const height: number = peak.elevation
  // @ts-expect-error a peak has no depth: the handler is given a Peak, not any landmark and not any
  peak.depth
})
on('lake:removed', (lake) => {
  const asLake: Lake = lake
  const depth: number = lake.depth
  // @ts-expect-error a lake has a depth, not an elevation
  lake.elevation
})
on('settlement:added', (place) => {
  const asSettlement: Settlement = place
  // @ts-expect-error a settlement has a population, not an elevation
  place.elevation
})
declare const forPeaks: (peak: Peak) => void
declare const forLakes: (lake: Lake) => void
on('peak:removed', forPeaks)
on('lake:added', forLakes)
// @ts-expect-error a handler written for lakes cannot listen for peaks
on('peak:removed', forLakes)
`,
  })
})

test('20.2 the emitter still calls the right handlers', async () => {
  const events = await load(dir, 'src/events.ts')
  const on = exported(events, 'on', 'src/events.ts')
  const emit = exported(events, 'emit', 'src/events.ts')
  const seen: string[] = []
  on('peak:added', (peak: { name: string }) => seen.push(peak.name))
  const told = emit('added', { kind: 'peak', name: 'Harrow Pike', elevation: 2451 })
  emit('removed', { kind: 'peak', name: 'Mount Corrin', elevation: 2914 })
  mark(told === 1, `emit('added', a peak) should call the one handler for 'peak:added' and return 1, and it returned ${told}.`)
  mark(seen.join() === 'Harrow Pike', `The handler for 'peak:added' should have been called once, with Harrow Pike. It saw: ${seen.join(', ') || 'nothing'}.`)
  const { lines, stderr, status } = run(dir, 'src/main.ts')
  mark(status === 0, `node src/main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'New peak: Mount Corrin', `The first line main.ts prints is "${lines[0]}".`)
})
