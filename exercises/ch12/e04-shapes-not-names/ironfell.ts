// The Ironfell party's own record of a crossing. It was written before the
// Guild had a Route type, and it has never heard of one.
// You do not need to change this file.

export interface Traverse {
  from: string
  to: string
  legs: number[]
  party: string
  season: 'summer' | 'winter'
  ropes: boolean
}

export const highTraverse: Traverse = {
  from: 'Fellmouth',
  to: 'Harrow Pike',
  legs: [8.5, 6.2, 4],
  party: 'Ironfell',
  season: 'summer',
  ropes: true,
}
