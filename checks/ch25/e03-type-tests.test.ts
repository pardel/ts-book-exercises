import { test } from 'vitest'
import { testsCatch, testsPass, typeTestsCatch, typeTestsPass, type Mutant } from '../support/ch25.ts'

const dir = 'exercises/ch25/e03-type-tests'
const file = 'src/atlas.ts'

// Types loosened one at a time. tsc has to report your tests for each.
const looseTypes: Mutant[] = [
  {
    when: `pluck's result is loosened to any[]`,
    file,
    from: 'key: K): T[K][] {',
    to: 'key: K): any[] {',
    hint: 'expectTypeOf(pluck(landmarks, \'elevation\')).toEqualTypeOf<number[]>() is exact, so any[] fails it. (toExtend would let any through.)',
  },
  {
    when: 'pluck forgets which key was asked for, and returns an array of every property type',
    file,
    from: 'export function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {',
    to: 'export function pluck<T>(items: readonly T[], key: keyof T): T[keyof T][] {',
    hint: 'Assert the exact result for one key: pluck(landmarks, \'elevation\') should be number[], not (string | number)[].',
  },
  {
    when: 'pluck accepts a key that the records do not have',
    file,
    from: `export function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  return items.map((item) => item[key])
}`,
    to: `export function pluck<T, K extends PropertyKey>(items: readonly T[], key: K): (K extends keyof T ? T[K] : unknown)[] {
  return items.map((item) => (item as any)[key])
}`,
    hint: 'The test for "this must not compile" is a call with // @ts-expect-error above it: pluck(landmarks, \'height\'). When the call compiles, the unused comment is the error.',
  },
  {
    when: 'indexById forgets the type of the records, and returns a Map of { id: string }',
    file,
    from: '(items: readonly T[]): Map<string, T> {',
    to: '(items: readonly T[]): Map<string, { id: string }> {',
    hint: 'expectTypeOf(indexById(landmarks)).toEqualTypeOf<Map<string, Landmark>>() pins the element type down.',
  },
  {
    when: 'isLandmark returns a plain boolean and no longer narrows',
    file,
    from: '(value: unknown): value is Landmark {',
    to: '(value: unknown): boolean {',
    hint: 'Inside if (isLandmark(value)) { … }, with value declared as unknown, expectTypeOf(value).toEqualTypeOf<Landmark>() only holds if the guard narrows.',
  },
]

// The guard broken at run time. A test of yours has to fail for each.
const brokenGuards: Mutant[] = [
  {
    when: 'isLandmark turns every object away, landmarks included',
    file,
    from: `if (typeof value !== 'object' || value === null) return false`,
    to: `if (typeof value === 'object' || value === null) return false`,
    hint: 'A guard is tested from both sides. This is the first side: a real landmark must be accepted.',
  },
  {
    when: 'isLandmark does not check that the elevation is a number',
    file,
    from: `'elevation' in value &&
    typeof value.elevation === 'number'`,
    to: `'elevation' in value`,
    hint: 'This is the other side: a record that is nearly a landmark, such as one whose elevation is the text \'312\', must be rejected.',
  },
  {
    when: 'isLandmark throws a TypeError for null instead of answering false',
    file,
    from: `if (typeof value !== 'object' || value === null) return false`,
    to: `if (typeof value !== 'object') return false`,
    hint: 'typeof null is \'object\'. Test that isLandmark(null) is false.',
  },
]

test('25.3 your tests pass when Vitest runs them', () => {
  testsPass(dir, { atLeast: 3 })
})

test('25.3 tsc finds no errors in your tests against the types as they are', () => {
  typeTestsPass(dir)
})

for (const mutant of looseTypes) {
  test(`25.3 tsc reports a test when ${mutant.when}`, () => {
    typeTestsCatch(dir, mutant)
  })
}

for (const mutant of brokenGuards) {
  test(`25.3 a test fails when ${mutant.when}`, () => {
    testsCatch(dir, mutant)
  })
}
