// 5.4 The soundings book
//
// This season's soundings arrive as one object: a key for each water, and
// under it the water's name and its soundings. sounding-book.js has the real
// one. A sounding whose depth is null was attempted and not measured.
//
// Write `summarise`, which takes a book of that shape and returns an array
// of lines, one for each water, in the book's order:
//
//   sedge: Lake Sedge, 4 soundings, deepest 31 m at S2
//   greywater: The Greywater, 3 soundings, deepest 4.2 m at G1
//   tarn: Corrin Tarn, 1 sounding, deepest 9.5 m at T1
//   mere: Tamsin Mere, not sounded
//   bar: Greywater Bar, 2 soundings, deepest 0 m at B1
//
// - Count only the soundings that were measured: depth is not null.
//   A depth of 0 was measured.
// - "1 sounding", but "2 soundings".
// - When two soundings are equally deep, name the first.
// - A water with no measured soundings is "not sounded".
//
// Object.entries gives you the keys and values of the book, for...of walks
// them, and a second for...of walks each water's soundings.
// main.js prints the summary of the real book: npm run field 5.4

export function summarise(book) {
  // Replace this line.
  return []
}
