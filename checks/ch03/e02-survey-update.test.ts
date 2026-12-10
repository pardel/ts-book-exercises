import { inspect, isDeepStrictEqual } from 'node:util'
import { test } from 'vitest'
import { describe, exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch03/e02-survey-update'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })

const make = () => [
  { id: 'corrin', name: 'Mount Corrin', elevation: 2910 },
  { id: 'sedge', name: 'Lake Sedge', elevation: 312 },
  { id: 'quay', name: 'Lantern Quay', elevation: 4 },
]

test('3.2 applyUpdate returns an archive with the changes applied', async () => {
  const applyUpdate = exported(await load(dir, 'update.js'), 'applyUpdate', 'update.js')
  const updated = applyUpdate(make(), 'corrin', { elevation: 2914, surveyed: 1994 })
  mark(Array.isArray(updated), `applyUpdate should return an array of landmarks, and it returned ${show(updated)}.`)
  mark(updated.length === 3, `The new archive should have all 3 landmarks, and it has ${updated.length}.`)
  mark(
    !updated.includes(undefined),
    `The new archive has undefined where a landmark should be: ${show(updated)}. A function given to map has to return something for every landmark, and for the ones that do not change, that is the landmark itself.`,
  )
  mark(
    isDeepStrictEqual(updated.map((l: any) => l?.id), ['corrin', 'sedge', 'quay']),
    `The landmarks should be in the same order as before: corrin, sedge, quay. They are: ${updated.map((l: any) => l?.id).join(', ')}.`,
  )
  const want = { id: 'corrin', name: 'Mount Corrin', elevation: 2914, surveyed: 1994 }
  mark(
    isDeepStrictEqual(updated[0], want),
    `After the update, Mount Corrin should be\n  ${show(want)}\nand it is\n  ${show(updated[0])}\nThe changes replace properties the landmark has and add the ones it does not have.`,
  )
  mark(isDeepStrictEqual(updated[1], make()[1]) && isDeepStrictEqual(updated[2], make()[2]), `Only the landmark with the id should change. The others are now ${show(updated.slice(1))}.`)

  const renamed = applyUpdate(make(), 'quay', { name: 'Lantern Quay Harbour' })
  mark(
    Array.isArray(renamed) && isDeepStrictEqual(renamed[2], { id: 'quay', name: 'Lantern Quay Harbour', elevation: 4 }),
    `applyUpdate(archive, 'quay', { name: 'Lantern Quay Harbour' }) should change the last landmark's name and keep its elevation. It is ${show(Array.isArray(renamed) ? renamed[2] : renamed)}.`,
  )
})

test('3.2 applyUpdate leaves the archive it was given as it was', async () => {
  const applyUpdate = exported(await load(dir, 'update.js'), 'applyUpdate', 'update.js')

  const archive = make()
  const updated = applyUpdate(archive, 'corrin', { elevation: 2914, surveyed: 1994 })
  mark(
    isDeepStrictEqual(archive, make()),
    `applyUpdate changed the archive it was given. Mount Corrin in the old archive is now ${show(archive[0])}. Make a new object for the updated landmark: { ...landmark, ...changes }.`,
  )
  mark(updated !== archive, 'applyUpdate returned the same array it was given. Return a new array, so that the old archive and the new one can differ.')

  // Frozen objects cannot be changed at all: an attempt is an error.
  const frozen = Object.freeze(make().map((landmark) => Object.freeze(landmark)))
  try {
    applyUpdate(frozen, 'sedge', { elevation: 314 })
  } catch (error) {
    mark(false, `applyUpdate tried to change the archive it was given, or a landmark in it (${describe(error)}). push, splice and assignments to a landmark's properties all change the original.`)
  }
})

test('3.2 an id that is not in the archive changes nothing', async () => {
  const applyUpdate = exported(await load(dir, 'update.js'), 'applyUpdate', 'update.js')
  const updated = applyUpdate(make(), 'atlantis', { elevation: 1 })
  mark(isDeepStrictEqual(updated, make()), `With an id that no landmark has, the new archive should have the same landmarks as the old one. It is ${show(updated)}.`)
})
