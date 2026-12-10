import { test } from 'vitest'
import { mark, run } from '../support/survey.ts'

const dir = 'exercises/ch01/e04-seal-total-ascent'

test('1.4 the route report adds the legs before printing them', () => {
  const { lines, stderr, status } = run(dir, 'route.js')
  mark(status === 0, `route.js stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Fellmouth to Wenlow Pass', `The first line should still be "Fellmouth to Wenlow Pass", and it is "${lines[0]}".`)
  mark(lines[1] === 'Legs: 612 m, 441 m', `The second line should still be "Legs: 612 m, 441 m", and it is "${lines[1]}".`)
  mark(lines[2] !== 'Total ascent: 612441 m', 'The total still reads 612441 m: the two numbers are joined as text, not added.')
  mark(lines[2] === 'Total ascent: 1053 m', `The last line should be "Total ascent: 1053 m", and it is "${lines[2]}".`)
})
