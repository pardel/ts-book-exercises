// 20.1 Sheet references

export type Column = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G'
export type Row = 1 | 2 | 3 | 4

// 7 columns times 4 rows: the compiler writes out all 28.
export type SheetRef = `${Column}${Row}`

// Whatever is left of the text once a Row has been matched at the end.
export type ColumnOf<R extends SheetRef> = R extends `${infer C}${Row}` ? C : never

// `infer N` alone would give the text '4'. `extends number` asks the
// compiler to read it as a number.
export type RowOf<R extends SheetRef> = R extends `${Column}${infer N extends number}` ? N : never

export function parseSheetRef(ref: SheetRef): { column: Column; row: Row } {
  // The casts are safe because of the parameter's type: a SheetRef is one
  // column letter followed by one row digit.
  return { column: ref[0] as Column, row: Number(ref[1]) as Row }
}
