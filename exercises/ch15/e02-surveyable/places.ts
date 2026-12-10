// 15.2 Surveyable
//
// survey.ts has the contract for anything that goes in the gazetteer: the
// Surveyable interface. Peak and Lake are meant to keep it, and neither
// does. tsc notices, but it reports them in main.ts, where they are used,
// and for each class it stops at the first thing it finds:
//
//   npx tsc -p exercises/ch15/e02-surveyable
//
// 1. Declare that both classes implement Surveyable. tsc will then report
//    each class's mistakes at the class.
//
// 2. Fix what it reports, without changing survey.ts:
//
//      - A peak's position is a GridPoint, not a pair.
//      - A label is a property that is read, not a method that is called.
//        Make each class's label a getter, so that it is worked out when it
//        is read and is always up to date: after peak.elevation changes,
//        peak.label shows the new height.
//
// Then run main.ts: npm run field 15.2

export class Peak {
  readonly id: string
  name: string
  east: number
  north: number
  elevation: number

  constructor(id: string, name: string, east: number, north: number, elevation: number) {
    this.id = id
    this.name = name
    this.east = east
    this.north = north
    this.elevation = elevation
  }

  position() {
    return [this.east, this.north]
  }

  describe(): string {
    return `${this.name} (${this.elevation} m)`
  }
}

export class Lake {
  readonly id: string
  name: string
  east: number
  north: number
  #soundings: number[] = []

  constructor(id: string, name: string, east: number, north: number) {
    this.id = id
    this.name = name
    this.east = east
    this.north = north
  }

  /** Records a depth measured from a boat, in metres. */
  sound(depth: number): void {
    this.#soundings.push(depth)
  }

  position() {
    return { east: this.east, north: this.north }
  }

  label(): string {
    const deepest = Math.max(0, ...this.#soundings)
    return `${this.name} (${deepest} m deep)`
  }
}
