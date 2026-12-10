// Describes two routes. You do not need to change this file.
import { describeRoute, fixed, totalAscent } from './routes.ts'

const legs = [612, 441, 208]

console.log(describeRoute('Fellmouth', 'Wenlow Pass'))
console.log(`  ${totalAscent(612, 441)} m of ascent`)

console.log(describeRoute('Fellmouth', 'Mount Corrin', 'Wenlow Pass'))
console.log(`  ${totalAscent(...legs)} m of ascent, ${fixed(totalAscent(...legs) / legs.length)} m a leg`)
console.log(`  ${fixed(totalAscent(...legs) * 3.28084, 0)} ft`)
