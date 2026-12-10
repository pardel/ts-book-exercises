import { inspect } from 'node:util'
import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch04/e01-converters'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })

test('4.1 makeConverter makes a function that converts and rounds', async () => {
  const makeConverter = exported(await load(dir, 'convert.js'), 'makeConverter', 'convert.js')
  const toFeet = makeConverter(3.28084)
  mark(typeof toFeet === 'function', `makeConverter(3.28084) should return a function, and it returned ${show(toFeet)}.`)
  mark(
    typeof toFeet(2914) === 'number',
    `The converter should return a number, and toFeet(2914) returned ${show(toFeet(2914))} (a ${typeof toFeet(2914)}). toFixed returns a string: round with Math.round.`,
  )
  mark(toFeet(2914) === 9560, `With const toFeet = makeConverter(3.28084), toFeet(2914) should return 9560, and it returns ${show(toFeet(2914))}. When digits is left out, the result is rounded to a whole number.`)
  mark(toFeet(312) === 1024, `toFeet(312) should return 1024, and it returns ${show(toFeet(312))}.`)

  const chainsToMetres = makeConverter(20.1168, 1)
  mark(chainsToMetres(10) === 201.2, `With const chainsToMetres = makeConverter(20.1168, 1), chainsToMetres(10) should return 201.2, and it returns ${show(chainsToMetres(10))}. To round to one decimal place: multiply by 10, round, divide by 10.`)
  const toKm = makeConverter(0.001, 3)
  mark(toKm(1873) === 1.873, `With const toKm = makeConverter(0.001, 3), toKm(1873) should return 1.873, and it returns ${show(toKm(1873))}.`)
  const metresToChains = makeConverter(1 / 20.1168, 2)
  mark(metresToChains(1000) === 49.71, `With makeConverter(1 / 20.1168, 2), converting 1000 should return 49.71, and it returns ${show(metresToChains(1000))}.`)
})

test('4.1 every converter remembers its own factor', async () => {
  const makeConverter = exported(await load(dir, 'convert.js'), 'makeConverter', 'convert.js')
  const toFeet = makeConverter(3.28084)
  const double = makeConverter(2)
  const tenths = makeConverter(0.1, 1)
  mark(
    toFeet(1000) === 3281 && double(21) === 42 && tenths(25) === 2.5,
    `Three converters were made, and then used: toFeet(1000) should be 3281, double(21) should be 42 and tenths(25) should be 2.5. They returned ${show(toFeet(1000))}, ${show(double(21))} and ${show(tenths(25))}. Keep the factor and the digits in the parameters of makeConverter, where each converter has its own, and not in variables outside it.`,
  )
})

test('4.1 makeOdometer keeps a running total', async () => {
  const makeOdometer = exported(await load(dir, 'convert.js'), 'makeOdometer', 'convert.js')
  const walked = makeOdometer()
  mark(typeof walked === 'function', `makeOdometer() should return a function, and it returned ${show(walked)}.`)
  const first = walked(3.5)
  const second = walked(2)
  mark(first === 3.5, `The first call, walked(3.5), should return 3.5, and it returned ${show(first)}.`)
  mark(second === 5.5, `After walked(3.5), walked(2) should return the total, 5.5, and it returned ${show(second)}. The total is a variable that the returned function closes over: declare it with let inside makeOdometer.`)
  const read = walked()
  mark(!Number.isNaN(read), 'walked() with no distance returned NaN: a missing argument is undefined, and a number plus undefined is NaN. Give the parameter a default of 0.')
  mark(read === 5.5, `walked() with no distance should return the total so far, 5.5, and it returned ${show(read)}.`)
  const last = walked(0.25)
  mark(last === 5.75, `After that, walked(0.25) should return 5.75, and it returned ${show(last)}.`)
})

test('4.1 every odometer has a total of its own', async () => {
  const makeOdometer = exported(await load(dir, 'convert.js'), 'makeOdometer', 'convert.js')
  const eastern = makeOdometer()
  const coastal = makeOdometer()
  eastern(3.5)
  eastern(2)
  const coast = coastal(11.25)
  mark(
    coast === 11.25,
    `The Coastal party's odometer should start from 0, so its first call, coastal(11.25), should return 11.25. It returned ${show(coast)}. If the total is declared outside makeOdometer, every odometer shares it: declare it inside.`,
  )
  const east = eastern(0)
  mark(east === 5.5, `The Eastern party walked 3.5 km and 2 km, so its odometer should read 5.5. After the Coastal party used theirs, it reads ${show(east)}.`)
})
