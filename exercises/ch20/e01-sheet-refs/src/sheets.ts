// 20.1 Sheet references
//
// The atlas is printed on 28 sheets: seven columns, A to G from the west,
// and four rows, 1 to 4 from the south. A sheet's reference is its column
// and then its row: Lantern Quay is on A3, and Mount Corrin is on E4.
//
// At the moment a reference is any string, so 'H9', 'e4' and '4E' all pass.
//
//   1. Make Column and Row unions of literals, and build SheetRef from them
//      with a template literal type, so that it has exactly the 28
//      references and no others.
//   2. Write ColumnOf and RowOf, which take a reference apart in the type
//      system: ColumnOf<'E4'> is 'E', and RowOf<'E4'> is the number 4, not
//      the text '4'.
//   3. Give parseSheetRef a parameter of type SheetRef and the return type
//      { column: Column; row: Row }. The compiler cannot follow ref[0] or
//      Number(…), so a cast with `as` is fair here: the parameter's type
//      has already guaranteed what the text looks like.
//
// Then run main.ts: npm run field 20.1

export type Column = string
export type Row = number
export type SheetRef = string

export type ColumnOf<R extends SheetRef> = string
export type RowOf<R extends SheetRef> = number

export function parseSheetRef(ref: SheetRef) {
  return { column: ref[0], row: Number(ref.slice(1)) }
}
