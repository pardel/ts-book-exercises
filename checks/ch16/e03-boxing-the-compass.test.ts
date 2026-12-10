import { test } from 'vitest'
import { at, compiles, exported, load, mark, probe, readConfig, run } from '../support/survey.ts'

const dir = 'exercises/ch16/e03-boxing-the-compass'
const sixteen = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']

test('16.3 tsc finds no errors, with erasableSyntaxOnly still on', () => {
  const options = readConfig(at(dir, 'tsconfig.json')).compilerOptions ?? {}
  mark(options.erasableSyntaxOnly === true, 'Leave erasableSyntaxOnly on in tsconfig.json: the exercise is to write a compass that Node can run.')
  compiles(dir)
})

test('16.3 CompassPoint is the union of the sixteen names, derived from points', () => {
  probe(dir, {
    'probe.ts': `import { bearingOf, pointFor, points, type CompassPoint } from './compass.ts'
type _point = Expect<Equal<CompassPoint, ${sixteen.map((point) => `'${point}'`).join(' | ')}>>
type _each = Expect<Equal<(typeof points)[number], CompassPoint>>
type _first = Expect<Equal<(typeof points)[0], 'N'>>
type _pointFor = Expect<Equal<ReturnType<typeof pointFor>, CompassPoint>>
const southWest: number = bearingOf('SW')
const nearest: CompassPoint = pointFor(200)
// @ts-expect-error the list of points cannot be added to
points.push('N')
// @ts-expect-error there is no such point
bearingOf('NNNE')
// @ts-expect-error a bearing is a number of degrees
pointFor('north')
`,
  })
})

test('16.3 Node runs main.ts, and the compass is boxed correctly', () => {
  const { lines, stderr, status } = run(dir, 'main.ts')
  const reason = /ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX/.test(stderr) ? 'Node still finds an enum in compass.ts, which it cannot erase.' : `It printed:\n${stderr}`
  mark(status === 0, `node main.ts stopped with an error. ${reason}`)
  mark(lines[0] === `16 points: ${sixteen.join(' ')}`, `The first line should be "16 points: ${sixteen.join(' ')}", and it is "${lines[0]}".`)
  mark(lines[2] === '41.5 degrees is NE', `The third line should be "41.5 degrees is NE", and it is "${lines[2]}".`)
  mark(lines[5] === 'SW is 225 degrees', `The last line should be "SW is 225 degrees", and it is "${lines[5]}".`)
})

test('16.3 bearings and points convert both ways', async () => {
  const module = await load(dir, 'compass.ts')
  mark(Array.isArray(module.points), 'compass.ts should export points: a list of the sixteen names, in order from N.')
  mark(module.points.join(' ') === sixteen.join(' '), `points should be the sixteen names in order from N, and it is: ${module.points.join(' ')}`)
  const pointFor = exported(module, 'pointFor', 'compass.ts')
  const tried = [0, 11.2, 11.3, 90, 200, 348.7, 348.8, 359.9]
  const nearest = tried.map((bearing) => pointFor(bearing)).join(' ')
  mark(nearest === 'N N NNE E SSW NNW N N', `pointFor of ${tried.join(', ')} should be N N NNE E SSW NNW N N, and it is ${nearest}.`)
  const bearingOf = exported(module, 'bearingOf', 'compass.ts')
  const bearings = sixteen.map((point) => bearingOf(point)).join(' ')
  mark(
    bearings === sixteen.map((_, index) => index * 22.5).join(' '),
    `bearingOf should give each point its bearing, 22.5 degrees apart from 0 to 337.5. For the sixteen points in order it gives: ${bearings}`,
  )
})
