// 15.1 The instrument room
//
// The Instrument room's ledger came over from JavaScript as it was. Node
// still runs it (npm run field 15.1), and tsc has a long list:
//
//   npx tsc -p exercises/ch15/e01-the-instrument-room
//
// Make it TypeScript:
//
//   1. Declare every field, with a type.
//        serial     is text, and never changes after the constructor.
//        readings   is a list of numbers that only an instrument and its
//                   subclasses may touch: not private, and not public.
//        bearing and pressure are numbers.
//
//   2. Nobody should be able to write `new Instrument('X-1')`: an instrument
//      that cannot read anything is no instrument. Make the class abstract.
//      Its `read` has no sensible body, so make that abstract too, returning
//      a number. Every instrument also has a `unit`, which is text that never
//      changes: declare it in Instrument as an abstract member, so that
//      `summary` may use it and every subclass must provide it.
//
//   3. Barometer replaces `summary`. This exercise's tsconfig.json turns on
//      noImplicitOverride, so the replacement has to say that it is one.
//
//   4. Annotate the parameters and the return types.

export class Instrument {
  constructor(serial) {
    this.serial = serial
    this.readings = []
  }

  read() {
    throw new Error('read() is not implemented')
  }

  /** Takes a reading and keeps it. */
  record() {
    this.readings.push(this.read())
  }

  summary() {
    return `${this.serial}: ${this.readings.join(', ')} ${this.unit}`
  }
}

/** Measures the bearing to a landmark, in degrees. */
export class Theodolite extends Instrument {
  unit = 'degrees'

  constructor(serial, bearing) {
    super(serial)
    this.bearing = bearing
  }

  read() {
    return this.bearing
  }
}

/** Measures air pressure, in hectopascals. */
export class Barometer extends Instrument {
  unit = 'hPa'

  constructor(serial, pressure) {
    super(serial)
    this.pressure = pressure
  }

  read() {
    return this.pressure
  }

  summary() {
    return `Barometer ${super.summary()}`
  }
}
