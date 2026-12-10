// A route: where it starts, where it ends, and the length of each leg in
// kilometres. You do not need to change this file.
export class Route {
  constructor(from, to, legs) {
    this.from = from
    this.to = to
    this.legs = legs
  }

  get distance() {
    let sum = 0
    for (const leg of this.legs) sum += leg
    return sum
  }

  // Template literals and String() call toString when they are given an object.
  toString() {
    return `${this.from} to ${this.to}, ${this.distance.toFixed(1)} km`
  }
}
