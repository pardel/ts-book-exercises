// 13.3 Entries in the old ledger
//
// The 1887 ledger has been read into the survey, and its columns hold more
// than one type of value. These three functions tidy them up. They came
// over from the sketches without types, and one has a bug that Chapter 5
// warned about.
//
//   1. An Entry in the height column is text, a number, or undefined (the
//      cell was empty). Declare and export type Entry.
//   2. height(entry: Entry): number | undefined
//        - undefined stays undefined;
//        - a number is a height in metres, 0 included: Greywater Mouth is at
//          sea level;
//        - text is converted with Number(), except that blank text ('' or
//          only spaces) and text that is not a number give undefined.
//   3. heights(column: Entry | Entry[]): number[]
//      A column may be one entry or a list of them. Return the heights that
//      are there, in order, leaving out the undefined ones.
//   4. year(surveyed: Date | string | undefined): number | undefined
//      The year of a survey, which the ledger gives as a Date, as text such
//      as '1887-06-14', or not at all.
//
// Narrow each union with the test that suits it: typeof, a comparison with
// undefined, Array.isArray, instanceof.
//
//   npx tsc -p exercises/ch13/e03-old-entries

export function height(entry) {
  if (!entry) return undefined
  return Number(entry)
}

export function heights(column) {
  return column.map(height)
}

export function year(surveyed) {
  return surveyed.getFullYear()
}
