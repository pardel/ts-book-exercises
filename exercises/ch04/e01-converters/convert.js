// 4.1 Converters
//
// The Guild converts units all day: metres to feet, chains to metres,
// metres to kilometres. Every one of these is a multiplication by a fixed
// factor, so one function can make them all.
//
// 1. makeConverter(factor, digits) returns a function. That function takes
//    a value, multiplies it by the factor, and returns the result as a
//    number, rounded to `digits` decimal places. When digits is left out,
//    the result is rounded to a whole number.
//
//      const toFeet = makeConverter(3.28084)
//      toFeet(2914)             returns 9560
//
//      const chainsToMetres = makeConverter(20.1168, 1)
//      chainsToMetres(10)       returns 201.2
//
// 2. makeOdometer() returns a function that keeps a running total of the
//    kilometres a party has walked. Called with a distance, it adds the
//    distance and returns the new total. Called with nothing, it returns
//    the total so far.
//
//      const walked = makeOdometer()
//      walked(3.5)              returns 3.5
//      walked(2)                returns 5.5
//      walked()                 returns 5.5
//
//    Every odometer has a total of its own, which starts at 0.
//
// main.js uses two converters and two odometers: npm run field 4.1

export function makeConverter(factor, digits) {
  // Replace this line.
  return (value) => value
}

export function makeOdometer() {
  // Replace this line.
  return (km) => km
}
