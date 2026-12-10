// These functions are pure, so this check needs no browser and no jsdom:
// it calls them with numbers and looks at the numbers that come back.
import { test } from 'vitest'
import { compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch27/e01-kilometres-to-pixels'

interface Bounds {
  west: number
  east: number
  south: number
  north: number
}
interface Pixel {
  x: number
  y: number
}

const near = (a: unknown, b: number) => typeof a === 'number' && Math.abs(a - b) < 1e-6
const show = (value: unknown) => JSON.stringify(value)

test('27.1 tsc finds no errors', () => {
  compiles(dir)
})

test('27.1 the types say what the functions promise', () => {
  probe(dir, {
    'probe.ts': `import { landmarks, type Landmark } from './src/landmarks.ts'
import { boundsOf, toPixels, type Bounds, type Pixel } from './src/scale.ts'
const bounds = boundsOf(landmarks, 5)
type _bounds = Expect<Equal<typeof bounds, Bounds | undefined>>
// @ts-expect-error an empty atlas has no bounds, so the caller must check first
bounds.west
declare const corrin: Landmark
declare const box: Bounds
const pixel = toPixels(corrin, box, { width: 720, height: 360 })
type _pixel = Expect<Equal<typeof pixel, Pixel>>
// @ts-expect-error bounds that might be undefined are not bounds
toPixels(corrin, bounds, { width: 720, height: 360 })
// @ts-expect-error a size needs a height
toPixels(corrin, box, { width: 720 })
`,
  })
})

test('27.1 boundsOf finds the rectangle that holds every point', async () => {
  const scale = await load(dir, 'src/scale.ts')
  const { landmarks } = await load(dir, 'src/landmarks.ts')
  const boundsOf = exported<(points: readonly object[], margin?: number) => Bounds | undefined>(scale, 'boundsOf', 'src/scale.ts')

  mark(boundsOf([]) === undefined, `boundsOf([]) should be undefined: an empty list has no bounds. It returns ${show(boundsOf([]))}.`)

  const all = boundsOf(landmarks)
  mark(all !== undefined, 'boundsOf(landmarks) returns undefined. It should return the rectangle that holds all ten landmarks.')
  const want = { west: 5.5, east: 120.4, south: 37.8, north: 61 }
  for (const side of ['west', 'east', 'south', 'north'] as const) {
    mark(near(all[side], want[side]), `For the ten landmarks, boundsOf should give ${side}: ${want[side]}, and it gives ${side}: ${show(all[side])}. (The whole answer: ${show(all)})`)
  }

  const grown = boundsOf(landmarks, 5)
  const wantGrown = { west: 0.5, east: 125.4, south: 32.8, north: 66 }
  for (const side of ['west', 'east', 'south', 'north'] as const) {
    mark(near(grown?.[side], wantGrown[side]), `With a margin of 5 km, ${side} should be ${wantGrown[side]}, and it is ${show(grown?.[side])}. The margin moves every side outwards.`)
  }

  const one = boundsOf([{ east: 86.2, north: 61 }], 2)
  mark(
    near(one?.west, 84.2) && near(one?.east, 88.2) && near(one?.south, 59) && near(one?.north, 63),
    `One point at 86.2E 61.0N with a margin of 2 km should give a box 4 km square around it, and boundsOf gives ${show(one)}.`,
  )
})

test('27.1 toPixels puts north at the top and keeps one scale', async () => {
  const scale = await load(dir, 'src/scale.ts')
  const toPixels = exported<(point: object, bounds: Bounds, size: object) => Pixel>(scale, 'toPixels', 'src/scale.ts')
  const at = (east: number, north: number, bounds: Bounds, width: number, height: number) => toPixels({ east, north }, bounds, { width, height })
  const is = (pixel: Pixel, x: number, y: number) => near(pixel?.x, x) && near(pixel?.y, y)

  // 100 km by 50 km in 400 by 200 pixels: 4 pixels per kilometre, and no room to spare.
  const wide: Bounds = { west: 0, east: 100, south: 0, north: 50 }
  const southWest = at(0, 0, wide, 400, 200)
  mark(
    is(southWest, 0, 200),
    `In bounds 100 km wide and 50 km tall, drawn at 400 by 200 pixels, the south-west corner should be at the bottom left, { x: 0, y: 200 }. toPixels gives ${show(southWest)}.${near(southWest?.y, 0) ? ' North is up: pixel y grows downwards.' : ''}`,
  )
  const northEast = at(100, 50, wide, 400, 200)
  mark(is(northEast, 400, 0), `In the same picture, the north-east corner should be at the top right, { x: 400, y: 0 }. toPixels gives ${show(northEast)}.`)
  const middle = at(50, 25, wide, 400, 200)
  mark(is(middle, 200, 100), `In the same picture, the middle of the bounds should be the middle of the picture, { x: 200, y: 100 }. toPixels gives ${show(middle)}.`)

  // Bounds that do not start at the grid's origin.
  const ironfell: Bounds = { west: 70, east: 90, south: 50, north: 60 }
  const corrin = at(86.2, 61, ironfell, 400, 200)
  mark(is(corrin, 324, -20), `With bounds from 70E to 90E and 50N to 60N at 400 by 200 pixels (20 pixels per kilometre), 86.2E 61.0N should be at { x: 324, y: -20 }, just off the top. toPixels gives ${show(corrin)}. Measure from the bounds' edges, not from the grid's origin.`)

  // The same bounds in a square picture: the scale is still 4, and the map is centred top to bottom.
  const top = at(0, 50, wide, 400, 400)
  const bottom = at(100, 0, wide, 400, 400)
  mark(
    is(top, 0, 100) && is(bottom, 400, 300),
    `Bounds 100 km by 50 km in a picture of 400 by 400 pixels should keep 4 pixels per kilometre in both directions and sit in the middle: the north-west corner at { x: 0, y: 100 } and the south-east at { x: 400, y: 300 }. toPixels gives ${show(top)} and ${show(bottom)}.`,
  )

  // Tall bounds in a wide picture: the height decides the scale, and the map is centred left to right.
  const tall: Bounds = { west: 0, east: 50, south: 0, north: 100 }
  const a = at(0, 0, tall, 400, 200)
  const b = at(50, 100, tall, 400, 200)
  mark(
    is(a, 150, 200) && is(b, 250, 0),
    `Bounds 50 km by 100 km in a picture of 400 by 200 pixels fit at 2 pixels per kilometre, centred: the south-west corner at { x: 150, y: 200 } and the north-east at { x: 250, y: 0 }. toPixels gives ${show(a)} and ${show(b)}.`,
  )
})
