// Takes two readings with each instrument and prints the ledger.
// You do not need to change this file.
import { Barometer, Theodolite } from './instruments.ts'

const theodolite = new Theodolite('T-1887', 41.5)
const barometer = new Barometer('B-204', 812)

for (const instrument of [theodolite, barometer]) {
  instrument.record()
  instrument.record()
  console.log(instrument.summary())
}
