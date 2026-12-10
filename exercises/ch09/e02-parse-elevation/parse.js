// 9.2 Parse at the edge
//
// Heights reach the survey as text: typed on the command line, read from a
// ledger, copied from a sketch. parseElevation(text) is the door they come
// in by. It returns a number of metres, or it throws, so that nothing that
// is not a height gets any further.
//
//   parseElevation('2914')      returns 2914
//   parseElevation(' 312.5 ')   returns 312.5
//   parseElevation('-12')       returns -12
//
//   parseElevation(undefined)   throws TypeError: Expected an elevation as text, and got undefined
//   parseElevation(2914)        throws TypeError: Expected an elevation as text, and got number
//   parseElevation('')          throws TypeError: Not an elevation: ""
//   parseElevation('2,914')     throws TypeError: Not an elevation: "2,914"
//   parseElevation('2914m')     throws TypeError: Not an elevation: "2914m"
//   parseElevation('29140')     throws RangeError: Elevation out of range: 29140 m
//   parseElevation('-501')      throws RangeError: Elevation out of range: -501 m
//
// Nothing on Hesper is lower than -500 m or higher than 9000 m. The word
// after "got" is what typeof says about the value.
//
// Try it with: npm run field 9.2 2914   (and with other arguments, and none)

export function parseElevation(text) {
  return Number(text)
}
