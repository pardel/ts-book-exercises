import { test } from 'vitest'
import { compiles, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch12/e04-shapes-not-names'

test('12.4 tsc finds no errors', () => {
  compiles(dir)
})

test('12.4 anything with the shape of a Route is accepted, and a slip in a literal is not', () => {
  probe(dir, {
    'probe.ts': `import { highTraverse, type Traverse } from './ironfell.ts'
import { length, summary, type Route } from './route.ts'
const km: number = length(highTraverse)
const line: string = summary(highTraverse)
const asRoute: Route = highTraverse
const plain: Route = { from: 'Fellmouth', to: 'Wenlow Pass', legs: [8.5, 6.2] }
const noted: Route = { from: 'Fellmouth', to: 'Wenlow Pass', legs: [8.5, 6.2], note: 'snow on the pass' }
const fixedLegs: readonly number[] = [9.1, 7.4]
summary({ from: 'Tamsin', to: 'Lake Sedge', legs: fixedLegs })
const guided = { from: 'Tamsin', to: 'Lake Sedge', legs: [9.1, 7.4], guide: 'the ferryman' }
summary(guided)
// @ts-expect-error a misspelt property in an object literal is an excess property
summary({ from: 'Fellmouth', to: 'Wenlow Pass', legs: [8.5, 6.2], nite: 'snow on the pass' })
// @ts-expect-error a Route written out as a literal has no party: only what the tools use
const withParty: Route = { from: 'Fellmouth', to: 'Harrow Pike', legs: [8.5], party: 'Ironfell' }
// @ts-expect-error a route needs somewhere to go
summary({ from: 'Fellmouth', legs: [8.5] })
// @ts-expect-error legs are numbers of kilometres, not text
summary({ from: 'Fellmouth', to: 'Wenlow Pass', legs: ['8.5'] })
// @ts-expect-error a note is text
summary({ from: 'Fellmouth', to: 'Wenlow Pass', legs: [8.5], note: 3 })
// @ts-expect-error the tools only read the legs
plain.legs.push(4)
// @ts-expect-error a Route is not a Traverse: it has no party, season or ropes
const back: Traverse = plain
type _route = Expect<Equal<Route, { from: string; to: string; legs: readonly number[]; note?: string }>>
type _length = Expect<Equal<Parameters<typeof length>, [route: Route]>>
type _summary = Expect<Equal<Parameters<typeof summary>, [route: Route]>>
`,
  })
})

test('12.4 main.ts prints all three routes, with their notes', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(lines[0] === 'Fellmouth to Harrow Pike: 3 legs, 18.7 km', `The first line of main.ts's output is "${lines[0]}".`)
  mark(
    lines[1] === 'Fellmouth to Wenlow Pass: 2 legs, 14.7 km (snow on the pass)',
    `The second line should be "Fellmouth to Wenlow Pass: 2 legs, 14.7 km (snow on the pass)", and it is "${lines[1]}". The note is misspelt in main.ts, and tsc points at it once summary takes a Route.`,
  )
  mark(
    lines[2] === 'Tamsin to Lake Sedge: 2 legs, 16.5 km (ferry at Sedge)',
    `The third line should be "Tamsin to Lake Sedge: 2 legs, 16.5 km (ferry at Sedge)", and it is "${lines[2]}". tsc does not report this slip, because the object reaches summary through a variable.`,
  )
})
