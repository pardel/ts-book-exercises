// 3.4 To the file and back: a reference solution.

export function save(landmarks) {
  // The third argument is the indentation. (The second can filter or
  // replace properties, and null means "leave them alone".)
  return JSON.stringify(landmarks, null, 2)
}

export function load(text) {
  const landmarks = JSON.parse(text)
  // JSON.parse made these objects a moment ago and nobody else has seen
  // them, so changing them in place harms no one.
  for (const landmark of landmarks) {
    landmark.surveyed = new Date(landmark.surveyed)
  }
  return landmarks
}
