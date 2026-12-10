import { test } from 'vitest'
import { attempt, did, show } from '../support/ch09.ts'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch09/e04-the-tour'

const sedge = { id: 'sedge', name: 'Lake Sedge', kind: 'lake', elevation: 312, survey: 1921 }
const wenlow = { id: 'wenlow', name: 'Wenlow Pass', kind: 'pass', elevation: 6145, survey: 1887 }

test('9.4 a landmark is described with its height, not with undefined', async () => {
  const notes = await load(dir, 'field-notes.js')
  const describe = exported(notes, 'describe', 'field-notes.js')
  const height = exported(notes, 'height', 'field-notes.js')
  const metres = attempt(() => height(sedge))
  mark(
    !(!metres.threw && metres.value === undefined),
    "height gives undefined for Lake Sedge, which has an elevation of 312. Reading a property that does not exist is not an error in JavaScript: it gives undefined. Compare the property's name in height with its name in landmarks.js, letter by letter.",
  )
  mark(!metres.threw && metres.value === 312, `height(Lake Sedge) should be 312, and it ${did(metres)}.`)
  const line = attempt(() => describe(sedge))
  mark(!line.threw && line.value === 'Lake Sedge (lake, 312 m)', `describe(Lake Sedge) should return "Lake Sedge (lake, 312 m)", and it ${did(line)}.`)
})

test('9.4 a height from the 1887 survey is converted from feet', async () => {
  const notes = await load(dir, 'field-notes.js')
  const height = exported(notes, 'height', 'field-notes.js')
  const toMetres = exported(notes, 'toMetres', 'field-notes.js')
  const one = attempt(() => toMetres(3.28084, 'ft'))
  mark(
    !one.threw && typeof one.value === 'number' && Math.abs(one.value - 1) < 1e-9 && toMetres(312, 'm') === 312,
    `toMetres(value, unit) takes the value first and the unit second: toMetres(3.28084, 'ft') should be 1, and it ${did(one)}. toMetres was right as it was. Fix the call, not the function.`,
  )
  const metres = attempt(() => height(wenlow))
  mark(
    !(!metres.threw && Number.isNaN(metres.value)),
    "height gives NaN for Wenlow Pass, which the 1887 survey recorded as 6145 ft. Look at the call to toMetres and at the order of its parameters. Called the wrong way round, it compares 6145 with 'ft', finds no match, and returns the text 'ft' as if it were a measurement.",
  )
  mark(!metres.threw && metres.value === 1873, `height(Wenlow Pass) should be 1873, which is 6145 ft in whole metres, and it ${did(metres)}.`)
})

test('9.4 every elevation in landmarks.js is a number, and the total is a sum', async () => {
  const { landmarks } = await load(dir, 'landmarks.js')
  mark(Array.isArray(landmarks) && landmarks.length === 4, 'landmarks.js should still export the four landmarks.')
  for (const landmark of landmarks) {
    mark(
      typeof landmark.elevation === 'number',
      `In landmarks.js, the elevation of ${landmark.name} is ${typeof landmark.elevation === 'string' ? `the text '${landmark.elevation}'` : show(landmark.elevation)}, not a number. Adding text to a number joins them. Fix the value where it enters the program, not in each sum that uses it.`,
    )
  }
  const notes = await load(dir, 'field-notes.js')
  const totalHeight = exported(notes, 'totalHeight', 'field-notes.js')
  const total = attempt(() => totalHeight(landmarks))
  mark(!total.threw && total.value === 7550, `totalHeight(landmarks) should be the number 7550 (2914 + 2451 + 1873 + 312), and it ${did(total)}.`)
  const two = attempt(() => totalHeight([sedge, wenlow]))
  mark(!two.threw && two.value === 2185, `totalHeight of Lake Sedge and Wenlow Pass should be 2185, and it ${did(two)}.`)
})

test('9.4 a landmark that is not in the notes is reported where it goes missing', async () => {
  const notes = await load(dir, 'field-notes.js')
  const byId = exported(notes, 'byId', 'field-notes.js')
  const routeReport = exported(notes, 'routeReport', 'field-notes.js')

  const found = attempt(() => byId('wenlow'))
  mark(!found.threw && found.value?.name === 'Wenlow Pass', `byId('wenlow') should return the landmark Wenlow Pass, and it ${did(found)}.`)

  const missing = attempt(() => byId('fellmouth'))
  mark(
    missing.threw,
    `byId('fellmouth') ${did(missing)}, and there is no such landmark in the notes. The undefined travels on until something reads a property of it. Throw an Error here, where the landmark goes missing.`,
  )
  mark(missing.error instanceof Error, `byId('fellmouth') should throw an Error object, and it threw ${show(missing.error)}. A thrown string has no stack trace.`)
  mark(missing.error.message === 'No landmark with the id fellmouth', `byId('fellmouth') should throw an Error with the message "No landmark with the id fellmouth", and its message is "${missing.error.message}".`)

  const report = attempt(() => routeReport('fellmouth', 'wenlow'))
  mark(
    report.threw && report.error.message === 'No landmark with the id fellmouth',
    `routeReport('fellmouth', 'wenlow') should fail with byId's error, "No landmark with the id fellmouth", and it ${did(report)}.`,
  )
  const good = attempt(() => routeReport('sedge', 'corrin'))
  mark(!good.threw && good.value === 'sedge to corrin: 2602 m of climb', `routeReport('sedge', 'corrin') should return "sedge to corrin: 2602 m of climb", and it ${did(good)}.`)
})
