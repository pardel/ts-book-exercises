import { test } from 'vitest'
import { attempt, did, show } from '../support/ch09.ts'
import { exported, load, mark, run } from '../support/survey.ts'

const dir = 'exercises/ch09/e02-parse-elevation'

const call = (value: unknown) => `parseElevation(${typeof value === 'string' ? `'${value}'` : String(value)})`

test('9.2 parseElevation returns a number for text that is a height', async () => {
  const parseElevation = exported(await load(dir, 'parse.js'), 'parseElevation', 'parse.js')
  for (const [text, want] of [
    ['2914', 2914],
    [' 312.5 ', 312.5],
    ['-12', -12],
    ['0', 0],
    ['9000', 9000],
    ['-500', -500],
  ] as const) {
    const result = attempt(() => parseElevation(text))
    mark(!result.threw && result.value === want, `${call(text)} should return the number ${want}, and it ${did(result)}.`)
  }
})

test('9.2 parseElevation throws a TypeError for anything that is not a height', async () => {
  const parseElevation = exported(await load(dir, 'parse.js'), 'parseElevation', 'parse.js')
  // The message quotes the text. For blank text it may quote it as it came or trimmed: the exercise does not say which.
  const cases: Array<[unknown, string | string[], string]> = [
    [undefined, 'Expected an elevation as text, and got undefined', 'This is what arrives when the command line has no argument.'],
    [2914, 'Expected an elevation as text, and got number', 'The door is for text. Check typeof first.'],
    ['', 'Not an elevation: ""', "Number('') is 0, not NaN, so empty text needs a check of its own."],
    ['   ', ['Not an elevation: "   "', 'Not an elevation: ""'], "Number('   ') is 0, not NaN, so blank text needs a check of its own."],
    ['2,914', 'Not an elevation: "2,914"', "Number('2,914') is NaN, and parseFloat('2,914') is 2, which loses the 914. Test for NaN with Number.isNaN."],
    ['2914m', 'Not an elevation: "2914m"', "Number('2914m') is NaN, and parseFloat('2914m') is 2914, which lets the m through."],
    ['unknown', 'Not an elevation: "unknown"', "Number('unknown') is NaN. Test for it with Number.isNaN."],
  ]
  for (const [value, wanted, why] of cases) {
    const messages = [wanted].flat()
    const result = attempt(() => parseElevation(value))
    mark(result.threw, `${call(value)} should throw a TypeError, and it ${did(result)}. ${why}`)
    mark(result.error instanceof TypeError, `${call(value)} should throw a TypeError, and it threw ${show(result.error)}. ${why}`)
    mark(messages.includes(result.error.message), `${call(value)} should throw a TypeError with the message\n  ${messages[0]}\nand its message is\n  ${result.error.message}`)
  }
})

test('9.2 parseElevation throws a RangeError for a number that cannot be a height on Hesper', async () => {
  const parseElevation = exported(await load(dir, 'parse.js'), 'parseElevation', 'parse.js')
  for (const [text, message] of [
    ['29140', 'Elevation out of range: 29140 m'],
    ['9000.5', 'Elevation out of range: 9000.5 m'],
    ['-501', 'Elevation out of range: -501 m'],
  ]) {
    const result = attempt(() => parseElevation(text))
    mark(result.threw, `${call(text)} should throw a RangeError, and it ${did(result)}. A height is between -500 and 9000 m.`)
    mark(
      result.error instanceof RangeError,
      `${call(text)} should throw a RangeError, and it threw ${show(result.error)}. The text is a number, and the number is outside -500 to 9000: that is what RangeError is for.`,
    )
    mark(result.error.message === message, `${call(text)} should throw a RangeError with the message\n  ${message}\nand its message is\n  ${result.error.message}`)
  }
})

test('9.2 main.js reports a bad height instead of converting it', () => {
  const none = run(dir, 'main.js')
  mark(
    none.stderr.trim() === 'TypeError: Expected an elevation as text, and got undefined' && none.status === 1,
    `node main.js, with no height, should print the TypeError to stderr and exit with code 1. It printed:\n  ${(none.stdout + none.stderr).trim() || '(nothing)'}`,
  )
  const good = run(dir, 'main.js', { args: ['2914'] })
  mark(good.stdout.trim() === '2914 m is 9560 ft', `node main.js 2914 should print "2914 m is 9560 ft", and it prints "${good.stdout.trim()}".`)
})
