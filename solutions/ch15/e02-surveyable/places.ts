// 15.2 Surveyable: a reference solution.
import type { GridPoint, Surveyable } from './survey.ts'

// `implements` is a check and nothing more: it adds no members and types no
// parameters. What it changes is where a mistake is reported.
export class Peak implements Surveyable {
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

  position(): GridPoint {
    return { east: this.east, north: this.north }
  }

  // A getter with no setter is a readonly property, which is what the
  // interface asks for.
  get label(): string {
    return `${this.name} (${this.elevation} m)`
  }
}

export class Lake implements Surveyable {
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

  position(): GridPoint {
    return { east: this.east, north: this.north }
  }

  get label(): string {
    const deepest = Math.max(0, ...this.#soundings)
    return `${this.name} (${deepest} m deep)`
  }
}
