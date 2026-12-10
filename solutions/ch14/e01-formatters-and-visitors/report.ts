// 14.1 Formatters and visitors: a reference solution.

export type Landmark = { id: string; name: string; kind: string; elevation: number }

/** Turns one landmark into one line of text. */
export type Formatter = (landmark: Landmark) => string

/** Called with each landmark and its position. What it returns is ignored. */
export type Visitor = (landmark: Landmark, index: number) => void

// The type on the left gives `landmark` its type: no annotation is needed
// on the parameter, and each function is checked against the contract.
export const plain: Formatter = (landmark) => landmark.name

export const withHeight: Formatter = (landmark) => `${landmark.name} (${landmark.elevation} m)`

// This one returned a number. Formatter is what made tsc say so.
export const inFeet: Formatter = (landmark) => `${landmark.name} (${Math.round(landmark.elevation * 3.28084)} ft)`

/** Calls visit once for each landmark, in order. */
export function eachLandmark(landmarks: Landmark[], visit: Visitor): void {
  for (let index = 0; index < landmarks.length; index++) {
    visit(landmarks[index], index)
  }
}

/** One numbered line for each landmark, made by format. */
export function report(landmarks: Landmark[], format: Formatter): string[] {
  const lines: string[] = []
  // push returns the new length. A Visitor returns void, so that is allowed
  // and ignored.
  eachLandmark(landmarks, (landmark, index) => lines.push(`${index + 1}. ${format(landmark)}`))
  return lines
}
