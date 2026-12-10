// The Northern Sounds party's module. It exports a function and a list, and
// no types: nothing in it is called Sounding. You do not need to change
// this file, and the check will try your types against a different version
// of it.

const logbook = [
  { station: 'north', fjord: 'Long Sound', depth: 212 },
  { station: 'mid', fjord: 'Long Sound', depth: 340 },
  { station: 'bar', fjord: 'Grey Sound', depth: 18 },
  { station: 'head', fjord: 'Aird Sound', depth: 96 },
]

/** The party's soundings: depths in metres, by station. */
export async function fetchSoundings() {
  return logbook.map((entry) => ({ ...entry }))
}

export const FJORDS = ['Long Sound', 'Grey Sound', 'Aird Sound'] as const
