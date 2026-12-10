import { test } from 'vitest'
import { compiles, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch10/e02-annotate-in-comments'

test('10.2 tsc finds no errors in routes.js', () => {
  compiles(dir)
})

test('10.2 the JSDoc types reject wrong callers', () => {
  probe(dir, {
    'probe.ts': `import { ascent, summary } from './routes.js'
const total: number = ascent([612, 441])
const line: string = summary({ from: 'Fellmouth', to: 'Wenlow Pass', legs: [612, 441] })
// @ts-expect-error legs are numbers of metres, not text
ascent(['612', '441'])
// @ts-expect-error ascent takes an array, not one number
ascent(612)
// @ts-expect-error a route needs somewhere to go
summary({ from: 'Fellmouth', legs: [612] })
// @ts-expect-error a route's legs are numbers
summary({ from: 'Fellmouth', to: 'Wenlow Pass', legs: ['612'] })
type _ascent = Expect<Equal<ReturnType<typeof ascent>, number>>
type _summary = Expect<Equal<ReturnType<typeof summary>, string>>
`,
  })
})

test('10.2 the functions still work', async () => {
  const routes = await load(dir, 'routes.js')
  const line = routes.summary({ from: 'Fellmouth', to: 'Wenlow Pass', legs: [612, 441] })
  mark(line === 'Fellmouth to Wenlow Pass: 2 legs, 1053 m of ascent', `summary gives "${line}".`)
})
