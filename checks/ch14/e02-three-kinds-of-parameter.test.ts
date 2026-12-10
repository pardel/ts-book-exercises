import { test } from 'vitest'
import { code, compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch14/e02-three-kinds-of-parameter'

test('14.2 tsc finds no errors', () => {
  compiles(dir)
})

test('14.2 totalAscent takes any number of legs', () => {
  probe(dir, {
    'probe.ts': `import { totalAscent } from './routes.ts'
const none: number = totalAscent()
const two: number = totalAscent(612, 441)
const legs = [612, 441, 208]
const spread: number = totalAscent(...legs)
// @ts-expect-error every leg is a number of metres
totalAscent(612, '441')
// @ts-expect-error the legs are separate arguments, not one array
totalAscent([612, 441])
// @ts-expect-error a leg is a number of metres, and undefined is not one
totalAscent(612, undefined)
type _total = Expect<Equal<ReturnType<typeof totalAscent>, number>>
`,
  })
  mark(!/\barguments\b/.test(code(dir, 'routes.ts')), 'totalAscent still reads `arguments`. A rest parameter, ...legs, is a real array with a type.')
})

test('14.2 fixed has a default, and describeRoute an optional via', () => {
  probe(dir, {
    'probe.ts': `import { describeRoute, fixed } from './routes.ts'
const one: string = fixed(61)
const two: string = fixed(61, 2)
// @ts-expect-error the number of places is a number
fixed(61, '2')
// @ts-expect-error fixed needs a value to format
fixed()
type _fixed = Expect<Equal<Parameters<typeof fixed>, [value: number, places?: number]>>
const direct: string = describeRoute('Fellmouth', 'Wenlow Pass')
const via: string = describeRoute('Fellmouth', 'Mount Corrin', 'Wenlow Pass')
// @ts-expect-error a route needs somewhere to end
describeRoute('Fellmouth')
// @ts-expect-error a route goes via one place at most
describeRoute('Fellmouth', 'Mount Corrin', 'Wenlow Pass', 'Harrow Pike')
// @ts-expect-error a via is the name of a place
describeRoute('Fellmouth', 'Mount Corrin', 1873)
type _route = Expect<Equal<Parameters<typeof describeRoute>, [from: string, to: string, via?: string]>>
`,
  })
})

test('14.2 the three routines still give the right answers', async () => {
  const module = await load(dir, 'routes.ts')
  const totalAscent = exported(module, 'totalAscent', 'routes.ts')
  mark(totalAscent() === 0, `totalAscent() with no legs should be 0, and it is ${JSON.stringify(totalAscent())}.`)
  mark(totalAscent(612, 441, 208) === 1261, `totalAscent(612, 441, 208) should be 1261, and it is ${JSON.stringify(totalAscent(612, 441, 208))}.`)
  const fixed = exported(module, 'fixed', 'routes.ts')
  mark(fixed(61) === '61.0', `fixed(61) should use one decimal place and give "61.0", and it gives ${JSON.stringify(fixed(61))}.`)
  mark(fixed(2914.36776, 2) === '2914.37', `fixed(2914.36776, 2) should be "2914.37", and it is ${JSON.stringify(fixed(2914.36776, 2))}.`)
  mark(fixed(61, 0) === '61', `fixed(61, 0) should be "61": 0 is a number of places, not a missing one. It is ${JSON.stringify(fixed(61, 0))}.`)
  const describeRoute = exported(module, 'describeRoute', 'routes.ts')
  const direct = describeRoute('Fellmouth', 'Wenlow Pass')
  mark(direct === 'Fellmouth to Wenlow Pass', `describeRoute('Fellmouth', 'Wenlow Pass') should be "Fellmouth to Wenlow Pass", and it is "${direct}".`)
  const via = describeRoute('Fellmouth', 'Mount Corrin', 'Wenlow Pass')
  mark(via === 'Fellmouth to Mount Corrin via Wenlow Pass', `With a via, describeRoute should give "Fellmouth to Mount Corrin via Wenlow Pass", and it gives "${via}".`)
})

test('14.2 main.ts runs with Node', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[3] === '  1261 m of ascent, 420.3 m a leg', `The fourth line should be "  1261 m of ascent, 420.3 m a leg", and it is "${lines[3]}".`)
})
