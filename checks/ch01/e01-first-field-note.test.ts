import { test } from 'vitest'
import { code, copyExercise, mark, run, source } from '../support/survey.ts'

const dir = 'exercises/ch01/e01-first-field-note'

const want = ['Mount Corrin', 'Height: 2914 m (9560 ft)', 'Position: 86.2 km east, 61.0 km north']

test('1.1 prints the field note for Mount Corrin', () => {
  const { lines, stderr, status } = run(dir, 'main.js')
  mark(status === 0, `main.js stopped with an error:\n${stderr}`)
  mark(lines.length === 3, `main.js should print 3 lines, and it prints ${lines.length}:\n${lines.join('\n')}`)
  want.forEach((line, i) => {
    mark(lines[i] === line, `Line ${i + 1} should be\n  ${line}\nand it is\n  ${lines[i]}`)
  })
})

test('1.1 works the numbers out from the variables', () => {
  const text = code(dir, 'main.js')
  mark(!text.includes('9560'), 'The feet should be worked out from `elevation`, not typed in: the next landmark will have a different height.')
  mark(!/61\.0/.test(text), 'Print the position with toFixed(1) rather than typing 61.0, so that every position gets one decimal place.')

  // The rest is for a script that already prints Mount Corrin's note.
  if (run(dir, 'main.js').lines.join('\n') !== want.join('\n')) return

  // The next landmark: the same script, with Lantern Quay's values in its
  // four variables. (If the declarations have been rewritten, there is
  // nothing to swap, and the two tests above have to do.)
  const swaps: Array<[RegExp, string]> = [
    [/\bname\s*=\s*(['"`])Mount Corrin\1/, "name = 'Lantern Quay'"],
    [/\belevation\s*=\s*2914(?![\d.])/, 'elevation = 4'],
    [/\beast\s*=\s*86\.2(?!\d)/, 'east = 12'],
    [/\bnorth\s*=\s*61(?![\d.])/, 'north = 48.5'],
  ]
  let next = source(dir, 'main.js')
  if (!swaps.every(([from]) => from.test(next))) return
  for (const [from, to] of swaps) next = next.replace(from, to)

  const copy = copyExercise(dir, { 'main.js': next })
  try {
    const quay = ['Lantern Quay', 'Height: 4 m (13 ft)', 'Position: 12.0 km east, 48.5 km north']
    const { lines } = run(copy.dir, 'main.js')
    mark(
      lines.join('\n') === quay.join('\n'),
      `The next landmark has different numbers. With Lantern Quay's in the variables (elevation = 4, east = 12, north = 48.5), main.js should print\n  ${quay.join('\n  ')}\nand it prints\n  ${lines.join('\n  ')}\nEvery number in the text should come from a variable: Math.round(elevation * 3.28084) for the feet, and toFixed(1) for both parts of the position.`,
    )
  } finally {
    copy.remove()
  }
})
