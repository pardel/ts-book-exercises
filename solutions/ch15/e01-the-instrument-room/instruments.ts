// 15.1 The instrument room: a reference solution.

export abstract class Instrument {
  readonly serial: string
  protected readings: number[] = []

  constructor(serial: string) {
    this.serial = serial
  }

  // Abstract members have no body here. Every concrete subclass must
  // provide them, and tsc checks that it does.
  abstract readonly unit: string
  abstract read(): number

  /** Takes a reading and keeps it. */
  record(): void {
    this.readings.push(this.read())
  }

  summary(): string {
    return `${this.serial}: ${this.readings.join(', ')} ${this.unit}`
  }
}

/** Measures the bearing to a landmark, in degrees. */
export class Theodolite extends Instrument {
  readonly unit = 'degrees'
  bearing: number

  constructor(serial: string, bearing: number) {
    super(serial)
    this.bearing = bearing
  }

  read(): number {
    return this.bearing
  }
}

/** Measures air pressure, in hectopascals. */
export class Barometer extends Instrument {
  readonly unit = 'hPa'
  pressure: number

  constructor(serial: string, pressure: number) {
    super(serial)
    this.pressure = pressure
  }

  read(): number {
    return this.pressure
  }

  // Instrument has a summary with a body, so this replaces it, and
  // noImplicitOverride wants that said. (read and unit fill in abstract
  // members, which needs no keyword.)
  override summary(): string {
    return `Barometer ${super.summary()}`
  }
}
