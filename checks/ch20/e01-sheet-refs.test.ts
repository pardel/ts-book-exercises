import { test } from 'vitest'
import { compiles, exported, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch20/e01-sheet-refs'

test('20.1 tsc finds no errors', () => {
  compiles(dir)
})

test('20.1 a SheetRef is one of the 28 sheets and nothing else', () => {
  probe(dir, {
    'probe.ts': `import type { Column, Row, SheetRef } from './src/sheets.ts'
const quay: SheetRef = 'A3'
const corrin: SheetRef = 'E4'
const corner: SheetRef = 'G1'
// @ts-expect-error there is no column H
const beyond: SheetRef = 'H2'
// @ts-expect-error there is no row 5
const north: SheetRef = 'E5'
// @ts-expect-error columns are capital letters
const lower: SheetRef = 'e4'
// @ts-expect-error the column comes first
const backwards: SheetRef = '4E'
// @ts-expect-error a reference is two characters
const long: SheetRef = 'E41'
// @ts-expect-error a row is a number from 1 to 4
const row: Row = 0
type _columns = Expect<Equal<Column, 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G'>>
type _rows = Expect<Equal<Row, 1 | 2 | 3 | 4>>
type _sheets = Expect<Equal<SheetRef, \`\${Column}\${Row}\`>>
`,
  })
})

test('20.1 ColumnOf and RowOf take a reference apart', () => {
  probe(dir, {
    'probe.ts': `import type { ColumnOf, RowOf } from './src/sheets.ts'
type _column = Expect<Equal<ColumnOf<'E4'>, 'E'>>
type _first = Expect<Equal<ColumnOf<'A3'>, 'A'>>
type _row = Expect<Equal<RowOf<'E4'>, 4>>
type _number = Expect<Equal<RowOf<'A3'>, 3>>
`,
  })
})

test('20.1 parseSheetRef takes a SheetRef and returns its parts', async () => {
  probe(dir, {
    'probe.ts': `import { parseSheetRef, type Column, type Row, type SheetRef } from './src/sheets.ts'
declare const ref: SheetRef
const parts = parseSheetRef(ref)
const column: Column = parts.column
const row: Row = parts.row
// @ts-expect-error the row is a number, not text (and not any)
const rowText: string = parts.row
// @ts-expect-error the column is a letter, not a number (and not any)
const columnNumber: number = parts.column
parseSheetRef('E4')
// @ts-expect-error H9 is not a sheet
parseSheetRef('H9')
declare const text: string
// @ts-expect-error any old string is not a sheet reference
parseSheetRef(text)
`,
  })
  const parseSheetRef = exported(await load(dir, 'src/sheets.ts'), 'parseSheetRef', 'src/sheets.ts')
  for (const [ref, column, row] of [['E4', 'E', 4], ['A3', 'A', 3], ['G1', 'G', 1]] as const) {
    const parts = parseSheetRef(ref)
    mark(
      parts?.column === column && parts?.row === row,
      `parseSheetRef('${ref}') should return { column: '${column}', row: ${row} } with the row as a number, and it returns ${JSON.stringify(parts)}.`,
    )
  }
})

test('20.1 main.ts still runs with Node', () => {
  const { lines, stderr, status } = run(dir, 'src/main.ts')
  mark(status === 0, `node src/main.ts stopped with an error:\n${stderr}`)
  mark(lines[1] === 'Mount Corrin is on sheet E4: column E, row 4.', `The second line is "${lines[1]}".`)
})
