import { test } from 'vitest'
import { copyExercise, mark, run, source } from '../support/survey.ts'

const dir = 'exercises/ch08/e05-seal-morning-report'

const PROMISES =
  'The report prints promises, not lines. map with an async callback returns an array of promises, and so does calling ask without waiting. await Promise.all(...) turns an array of promises into an array of what they fulfil with.'

test('8.5 the report waits for the scouts it counts', () => {
  const { lines, stderr, status } = run(dir, 'report.js')
  mark(status === 0, `report.js stopped with an error:\n${stderr}`)
  mark(
    lines[0] !== 'Coastal party: 0 of 3 scouts back',
    'The report still says "0 of 3 scouts back": the count is printed before any scout has answered. Something has to wait for the scouts first, and forEach does not wait for an async callback.',
  )
  mark(lines[0] === 'Coastal party: 3 of 3 scouts back', `The first line should be "Coastal party: 3 of 3 scouts back", and it is "${lines[0]}".`)
  mark(!lines.some((line) => line.includes('Promise {')), PROMISES)
  mark(lines.length === 4, `The report should be 4 lines long, the count and one line for each scout, and it is ${lines.length}:\n${lines.join('\n')}`)
  const got = lines.slice(1)
  mark(
    got.join('|') !== 'Lantern Quay: 4 m|Greywater Mouth: 0 m|Saltreach Head: 38 m',
    'The lines are in the order in which the scouts answered, quickest first, not in the order of the roll. Promise.all keeps the order of the promises it is given, and so does a for...of loop that awaits each scout in turn. Pushing from inside the callbacks does not.',
  )
  const want = ['Saltreach Head: 38 m', 'Greywater Mouth: 0 m', 'Lantern Quay: 4 m']
  want.forEach((line, i) => {
    mark(got[i] === line, `Line ${i + 2} should be\n  ${line}\nand it is\n  ${got[i]}`)
  })
})

test('8.5 the report waits for as long as the scouts take, and prints what they report', () => {
  // A copy in which the scout to Saltreach Head is slower, and reports a different height.
  const before = source(dir, 'scouts.js')
  const scouts = before.replace('elevation: 38, ms: 45', 'elevation: 41, ms: 300')
  mark(scouts !== before, 'scouts.js has been changed, and this check needs it as it was: the scout to Saltreach Head should read { name: \'Saltreach Head\', elevation: 38, ms: 45 }.')
  const copy = copyExercise(dir, { 'scouts.js': scouts })
  try {
    const { lines, stderr, status } = run(copy.dir, 'report.js')
    mark(status === 0, `report.js stopped with an error:\n${stderr}`)
    const printed = `It printed:\n  ${lines.join('\n  ')}`
    mark(!lines.some((line) => line.includes('Promise {')), PROMISES)
    mark(
      lines[0] === 'Coastal party: 3 of 3 scouts back' && lines.length === 4,
      `In a copy where the scout to Saltreach Head takes 300 ms instead of 45, the report should still count and list all three scouts. It has to wait for the promises themselves, however long they take, not for a length of time. ${printed}`,
    )
    mark(
      lines.includes('Saltreach Head: 41 m'),
      `In a copy where the scout to Saltreach Head reports 41 m, the report should say so. Build each line from the reading that ask(id) fulfils with. ${printed}`,
    )
  } finally {
    copy.remove()
  }
})
