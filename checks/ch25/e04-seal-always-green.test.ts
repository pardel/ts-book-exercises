import { test } from 'vitest'
import { testsCatch, testsPass, type Mutant } from '../support/ch25.ts'
import { compiles } from '../support/survey.ts'

const dir = 'exercises/ch25/e04-seal-always-green'
const file = 'src/archive.ts'
const thrown = 'if (landmark === undefined) throw new RangeError(`The archive has no landmark with the id "${id}"`)\n  return landmark'

const mutants: Mutant[] = [
  {
    when: 'findLandmark answers undefined for an unknown id instead of rejecting',
    file,
    from: thrown,
    to: 'return landmark as Landmark',
    hint: 'When nothing is thrown, the catch block never runs, and a test that makes no assertions passes. await expect(findLandmark(\'atlantis\')).rejects.toThrow(RangeError) fails if the promise fulfils. So does expect.assertions(2) at the top of the test.',
  },
  {
    when: 'findLandmark rejects with a plain Error instead of a RangeError',
    file,
    from: 'throw new RangeError(',
    to: 'throw new Error(',
    hint: 'The original test did notice this one. .rejects.toThrow(RangeError) checks the class.',
  },
  {
    when: 'the error does not name the id that was not found',
    file,
    from: 'The archive has no landmark with the id "${id}"',
    to: 'The archive has no such landmark',
    hint: 'The original test did notice this one. .rejects.toThrow(\'atlantis\') checks that the message contains the id.',
  },
  {
    when: 'findLandmark rejects every id, known or not',
    file,
    from: 'landmarks.find((candidate) => candidate.id === id)',
    to: 'landmarks.find(() => false)',
    hint: 'Keep the test for an id that is in the archive.',
  },
]

test('25.4 your tests pass against archive.ts as it is', () => {
  testsPass(dir, { atLeast: 2 })
})

test('25.4 your tests have no type errors', () => {
  compiles(dir)
})

for (const mutant of mutants) {
  test(`25.4 a test fails when ${mutant.when}`, () => {
    testsCatch(dir, mutant)
  })
}
