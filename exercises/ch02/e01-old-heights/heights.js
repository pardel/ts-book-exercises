// 2.1 Heights from 1887
//
// The 1887 survey wrote its heights as text, in feet, with a comma in the
// thousands: '9,560 ft'. Later parties wrote metres: '2914 m'. Write
// `toMetres`, which takes one of these notes and returns the height in
// metres, as a number, rounded to the nearest whole metre:
//
//   toMetres('9,560 ft')    returns 2914   (9560 / 3.28084 is 2913.88...)
//   toMetres('2914 m')      returns 2914
//   toMetres('1872.6 m')    returns 1873
//   toMetres('  820 ft ')   returns 250    (spaces around a note are ignored)
//
// Some notes cannot be read. For those, return NaN and never 0: a peak
// recorded at sea level is worse than a peak with no height at all.
//
//   toMetres('illegible')   returns NaN
//   toMetres('? ft')        returns NaN
//   toMetres('')            returns NaN
//
// Every note that can be read ends in 'ft' or 'm'. There are 3.28084 feet
// in a metre.
//
// main.js converts a page of the 1887 field book: npm run field 2.1

export function toMetres(note) {
  // Replace this line.
  return Number(note)
}
