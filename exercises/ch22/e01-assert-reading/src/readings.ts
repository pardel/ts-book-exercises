// 22.1 Readings at the border
//
// The Instrument room's levelling book arrives as lines of JSON, one
// reading to a line. parseReading turns a line into a Reading, and at the
// moment tsc rejects it: JSON.parse gives a value that could be anything,
// and nothing has shown that it is a Reading.
//
// Make assertReading an assertion function: its return type says
// `asserts value is Reading`, and it throws a TypeError unless value is
//
//   - an object (not null), with
//   - `station`, a string,
//   - `elevation`, a finite number (NaN and Infinity are numbers to
//     typeof, and neither is a height), and
//   - `unit`, which is 'm' or 'ft'.
//
// The message matters: somebody will read it with a levelling book in the
// other hand. When a property is wrong, name it, and say what was found:
//
//   reading.elevation should be a number, and it is "820"
//
// Extra properties are fine. A height of 0 is fine too: Greywater Mouth is
// at sea level. Then run main.ts: npm run field 22.1

export interface Reading {
  /** Where the staff was held. */
  station: string
  /** The height read off the staff. */
  elevation: number
  unit: 'm' | 'ft'
}

export function assertReading(value: unknown): void {
  // Replace this line with the checks.
}

/** Reads one line of the levelling book. */
export function parseReading(line: string): Reading {
  const value: unknown = JSON.parse(line)
  assertReading(value)
  return value
}
