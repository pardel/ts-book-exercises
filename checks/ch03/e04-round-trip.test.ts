import { inspect, isDeepStrictEqual } from 'node:util'
import { test } from 'vitest'
import { describe, exported, load as loadModule, mark } from '../support/survey.ts'

const dir = 'exercises/ch03/e04-round-trip'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })

const make = () => [
  { id: 'corrin', name: 'Mount Corrin', elevation: 2914, surveyed: new Date('1887-06-14') },
  { id: 'sedge', name: 'Lake Sedge', elevation: 312, surveyed: new Date('1994-09-02') },
  { id: 'quay', name: 'Lantern Quay', elevation: 4, surveyed: new Date('2021-03-30T10:15:00.000Z') },
]

const clip = (text: string) => (text.length > 300 ? `${text.slice(0, 300)}…` : text)

test('3.4 save writes the archive as indented JSON', async () => {
  const save = exported(await loadModule(dir, 'store.js'), 'save', 'store.js')
  const text = save(make())
  mark(typeof text === 'string', `save should return a string of JSON, and it returned a value of type ${typeof text}.`)
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch (error) {
    mark(false, `save should return JSON text, and JSON.parse cannot read what it returned (${describe(error)}). It returned:\n${clip(text)}`)
  }
  mark(
    isDeepStrictEqual(parsed, JSON.parse(JSON.stringify(make()))),
    `The JSON that save returned does not hold the archive it was given. It returned:\n${clip(text)}`,
  )
  mark(
    text.trim() === JSON.stringify(make(), null, 2),
    `save returns the right data, but not indented with two spaces. JSON.stringify takes the indentation as its third argument. It returned:\n${clip(text)}`,
  )
})

test('3.4 load reads the archive back, with its dates', async () => {
  const load = exported(await loadModule(dir, 'store.js'), 'load', 'store.js')
  const text = JSON.stringify(make(), null, 2)
  const loaded = load(text)
  mark(Array.isArray(loaded), `load should return the array of landmarks, and it returned a value of type ${typeof loaded}.`)
  mark(loaded.length === 3, `load should return all 3 landmarks, and it returned ${loaded.length}.`)
  loaded.forEach((landmark: any, i: number) => {
    const want = make()[i]
    mark(
      landmark?.id === want.id && landmark.name === want.name && landmark.elevation === want.elevation,
      `Landmark ${i + 1} should have id '${want.id}', name '${want.name}' and elevation ${want.elevation}. load returned ${show(landmark)}.`,
    )
    mark(
      typeof landmark.surveyed !== 'string',
      `${want.name}'s surveyed is still the string '${landmark.surveyed}'. JSON has no dates: turn each one back into a Date with new Date(landmark.surveyed).`,
    )
    mark(landmark.surveyed instanceof Date, `${want.name}'s surveyed should be a Date, and it is ${show(landmark.surveyed)}.`)
    mark(
      landmark.surveyed.getTime() === want.surveyed.getTime(),
      `${want.name} was surveyed on ${want.surveyed.toISOString()}, and after loading the date is ${Number.isNaN(landmark.surveyed.getTime()) ? 'an invalid date' : landmark.surveyed.toISOString()}.`,
    )
  })
})

test('3.4 what was saved is what is loaded', async () => {
  const module = await loadModule(dir, 'store.js')
  const save = exported(module, 'save', 'store.js')
  const load = exported(module, 'load', 'store.js')
  const loaded = load(save(make()))
  mark(isDeepStrictEqual(loaded, make()), `load(save(landmarks)) should be equal to the landmarks that were saved, dates included. It is:\n${clip(show(loaded))}`)
})
