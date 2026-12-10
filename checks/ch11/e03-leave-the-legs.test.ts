import { test } from 'vitest'
import { compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch11/e03-leave-the-legs'

test('11.3 tsc finds no errors', () => {
  compiles(dir)
})

test('11.3 Legs can be read and cannot be changed', () => {
  probe(dir, {
    'probe.ts': `import { longest, thereAndBack, total, type Legs } from './routes.ts'
const legs: Legs = [8.5, 6.2, 4]
const most: number = longest(legs)
const km: number = total(legs)
const first: number = legs[0]
const round = thereAndBack(legs)
round.push(1.5)
longest([8.5, 6.2])
// @ts-expect-error Legs cannot be added to
legs.push(3)
// @ts-expect-error Legs cannot be sorted in place
legs.sort()
// @ts-expect-error a leg cannot be overwritten
legs[0] = 0
// @ts-expect-error legs are numbers of kilometres, not text
total(['8.5'])
type _legs = Expect<Equal<Legs, readonly number[]>>
type _longest = Expect<Equal<Parameters<typeof longest>, [legs: readonly number[]]>>
type _thereAndBack = Expect<Equal<Parameters<typeof thereAndBack>, [legs: readonly number[]]>>
type _total = Expect<Equal<Parameters<typeof total>, [legs: readonly number[]]>>
type _returned = Expect<Equal<ReturnType<typeof thereAndBack>, number[]>>
`,
  })
})

test('11.3 the functions leave their argument as they found it', async () => {
  const routes = await load(dir, 'routes.ts')
  const longest = exported(routes, 'longest', 'routes.ts')
  const thereAndBack = exported(routes, 'thereAndBack', 'routes.ts')
  const total = exported(routes, 'total', 'routes.ts')

  const legs = [6.2, 8.5, 4]
  const most = longest(legs)
  mark(most === 8.5, `longest([6.2, 8.5, 4]) should be 8.5, and it is ${JSON.stringify(most)}.`)
  mark(JSON.stringify(legs) === '[6.2,8.5,4]', `longest changed the array it was given: [6.2, 8.5, 4] is now ${JSON.stringify(legs)}. Sort a copy.`)

  const round = thereAndBack(legs)
  mark(JSON.stringify(round) === '[6.2,8.5,4,4,8.5,6.2]', `thereAndBack([6.2, 8.5, 4]) should be [6.2, 8.5, 4, 4, 8.5, 6.2], and it is ${JSON.stringify(round)}.`)
  mark(JSON.stringify(legs) === '[6.2,8.5,4]', `thereAndBack changed the array it was given: [6.2, 8.5, 4] is now ${JSON.stringify(legs)}. Build a new array.`)
  mark(round !== legs, 'thereAndBack returned the array it was given. It should return a new one.')

  const km = total(legs)
  mark(typeof km === 'number' && Math.abs(km - 18.7) < 1e-9, `total([6.2, 8.5, 4]) should be 18.7, and it is ${JSON.stringify(km)}.`)
})
