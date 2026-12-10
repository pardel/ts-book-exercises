// 14.1 Formatters and visitors
//
// The Archive office's report takes a list of landmarks and a function that
// turns one landmark into one line of text. The functions came over from the
// JavaScript sketches without types, and tsc lists what it cannot work out:
//
//   npx tsc -p exercises/ch14/e01-formatters-and-visitors
//
// 1. Export two function types:
//
//      Formatter  takes a Landmark and returns text.
//      Visitor    is called with a Landmark and its position in the list (a
//                 number, from 0). Whatever a visitor returns is ignored.
//
// 2. Give plain, withHeight and inFeet the type Formatter, and let that type
//    give their parameters a type: do not annotate `landmark` three times.
//    One of the three does not keep the contract, and tsc will say which.
//    Make it return text like "Mount Corrin (9560 ft)".
//
// 3. Annotate eachLandmark and report, using your two types. eachLandmark
//    returns nothing, and report returns the lines.
//
// Then run main.ts: npm run field 14.1

export type Landmark = { id: string; name: string; kind: string; elevation: number }

export const plain = (landmark) => landmark.name

export const withHeight = (landmark) => `${landmark.name} (${landmark.elevation} m)`

export const inFeet = (landmark) => Math.round(landmark.elevation * 3.28084)

/** Calls visit once for each landmark, in order. */
export function eachLandmark(landmarks, visit) {
  for (let index = 0; index < landmarks.length; index++) {
    visit(landmarks[index], index)
  }
}

/** One numbered line for each landmark, made by format. */
export function report(landmarks, format) {
  const lines = []
  eachLandmark(landmarks, (landmark, index) => lines.push(`${index + 1}. ${format(landmark)}`))
  return lines
}
