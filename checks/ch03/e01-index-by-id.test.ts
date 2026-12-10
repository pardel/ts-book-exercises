import { inspect, isDeepStrictEqual } from 'node:util'
import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch03/e01-index-by-id'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })
const isObject = (value: unknown) => typeof value === 'object' && value !== null && !Array.isArray(value)

test('3.1 indexById files each landmark under its id', async () => {
  const indexById = exported(await load(dir, 'index.js'), 'indexById', 'index.js')
  const landmarks = [
    { id: 'corrin', name: 'Mount Corrin', elevation: 2914 },
    { id: 'harrow', name: 'Harrow Pike', elevation: 2451 },
    { id: 'sedge', name: 'Lake Sedge', elevation: 312 },
  ]
  const before = show(landmarks)
  const index = indexById(landmarks)
  mark(isObject(index), `indexById should return an object with a property for each id, and it returned ${Array.isArray(index) ? 'an array' : show(index)}.`)
  mark(
    isDeepStrictEqual(Object.keys(index), ['corrin', 'harrow', 'sedge']),
    `The index should have one property for each id: corrin, harrow and sedge. Its properties are: ${Object.keys(index).join(', ') || '(none)'}.`,
  )
  for (const landmark of landmarks) {
    mark(
      isDeepStrictEqual(index[landmark.id], landmark),
      `index.${landmark.id} should be the landmark ${show(landmark)}, and it is ${show(index[landmark.id])}. Each pair for Object.fromEntries is [the id, the whole landmark].`,
    )
  }
  mark(show(landmarks) === before, 'indexById changed the array it was given. Build the index without changing the landmarks.')
  const empty = indexById([])
  mark(isObject(empty) && Object.keys(empty).length === 0, `indexById([]) should return an empty object, and it returned ${show(empty)}.`)
})

test('3.1 inFeet converts every height and leaves the original alone', async () => {
  const inFeet = exported(await load(dir, 'index.js'), 'inFeet', 'index.js')
  const heights = { corrin: 2914, harrow: 2451, sedge: 312, quay: 4 }
  const feet = inFeet(heights)
  mark(isObject(feet), `inFeet should return an object, and it returned ${Array.isArray(feet) ? 'an array: Object.fromEntries turns the pairs back into an object' : show(feet)}.`)
  mark(
    isDeepStrictEqual(heights, { corrin: 2914, harrow: 2451, sedge: 312, quay: 4 }),
    `inFeet changed the object it was given, which is now ${show(heights)}. Build a new object and leave the metres as they were.`,
  )
  mark(feet !== heights, 'inFeet returned the object it was given. It should return a new one.')
  const want = { corrin: 9560, harrow: 8041, sedge: 1024, quay: 13 }
  mark(
    isDeepStrictEqual(feet, want),
    `inFeet(${show(heights)})\n  should return ${show(want)}\n  and it returns ${show(feet)}\n  Multiply each height by 3.28084 and round it with Math.round.`,
  )
})
