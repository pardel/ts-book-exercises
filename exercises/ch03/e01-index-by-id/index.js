// 3.1 An index of the archive
//
// The archive is an array, so finding one landmark means searching all of
// it. An index is an object with one property for each landmark, named by
// the landmark's id, so that index.corrin is Mount Corrin's record.
//
// 1. indexById(landmarks) returns that object.
//
//      indexById([
//        { id: 'corrin', name: 'Mount Corrin', elevation: 2914 },
//        { id: 'sedge', name: 'Lake Sedge', elevation: 312 },
//      ])
//
//    returns
//
//      {
//        corrin: { id: 'corrin', name: 'Mount Corrin', elevation: 2914 },
//        sedge: { id: 'sedge', name: 'Lake Sedge', elevation: 312 },
//      }
//
// 2. inFeet(heights) takes an object of heights in metres, by id, and
//    returns a new object with the same ids and the heights in feet, each
//    rounded to a whole number. The object it was given does not change.
//
//      inFeet({ corrin: 2914, sedge: 312 })   returns { corrin: 9560, sedge: 1024 }
//
// There are 3.28084 feet in a metre.
// main.js looks two landmarks up in the index: npm run field 3.1

export function indexById(landmarks) {
  // Replace this line.
  return {}
}

export function inFeet(heights) {
  // Replace this line.
  return {}
}
