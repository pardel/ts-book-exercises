// A landmark with something inside it: a position, and the record of the
// survey that measured it. You do not need to change this file.

export interface Landmark {
  id: string
  /** Every name the landmark has gone by. The first is the current one. */
  names: string[]
  position: { east: number; north: number }
  elevation: number
  survey: {
    party: string
    year: number
    instrument: { name: string; error: number }
  }
}

export const corrin: Landmark = {
  id: 'corrin',
  names: ['Mount Corrin', 'Corrin Fell'],
  position: { east: 86.2, north: 61 },
  elevation: 2914,
  survey: {
    party: 'Ironfell party',
    year: 1998,
    instrument: { name: 'theodolite', error: 0.5 },
  },
}
