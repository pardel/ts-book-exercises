// The four directions a sighting can be recorded in. This is the one place
// where they are written down.

// `as const` keeps each value's literal type and makes the object readonly:
// Compass.North is the type 'north', not string.
export const Compass = {
  North: 'north',
  East: 'east',
  South: 'south',
  West: 'west',
} as const
