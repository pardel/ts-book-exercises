// 3.4 To the file and back
//
// Between sessions the archive is kept as JSON text in a file.
//
// 1. save(landmarks) returns the landmarks as JSON text, indented with two
//    spaces, so that people can read the file and compare two versions of it.
//
// 2. load(text) takes that text and returns the landmarks. JSON has no
//    dates, so every `surveyed` was written out as a string. load turns
//    each one back into a Date, so that load(save(landmarks)) is equal to
//    what was saved.
//
//      new Date('1887-06-14T00:00:00.000Z')   makes a Date from the text
//                                             that JSON.stringify wrote
//
// main.js saves a small archive and loads it again: npm run field 3.4

export function save(landmarks) {
  // Replace this line.
  return String(landmarks)
}

export function load(text) {
  // Replace this line.
  return []
}
