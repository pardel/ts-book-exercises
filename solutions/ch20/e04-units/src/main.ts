// The climb from Fellmouth to the summit of Mount Corrin. The two heights
// are as the Guild holds them: do not change the numbers or their units.
import { climb, feet, feetToMetres, metres } from './units.ts'

const fellmouth = metres(820) // from the 2019 levelling
const corrin = feet(9560) // from the 1887 survey's ledger

console.log(`Fellmouth to Mount Corrin: ${climb(fellmouth, feetToMetres(corrin)).toFixed(1)} m of climbing`)
