// Prints where two landmarks are in the atlas. You do not need to change
// this file.
import { parseSheetRef, type SheetRef } from './sheets.ts'

const sheets: Array<[place: string, ref: SheetRef]> = [
  ['Lantern Quay', 'A3'],
  ['Mount Corrin', 'E4'],
]

for (const [place, ref] of sheets) {
  const { column, row } = parseSheetRef(ref)
  console.log(`${place} is on sheet ${ref}: column ${column}, row ${row}.`)
}
