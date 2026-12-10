// The Guild's runners, from before it used promises. You do not need to
// change this file.
//
// sendRunner(id, done) sends a runner to a landmark and returns at once.
// Some time later it calls done(error, report): with an Error if the runner
// could not get there, or with null and the report if it could.
const landmarks = {
  corrin: { name: 'Mount Corrin', elevation: 2914, ms: 30 },
  wenlow: { name: 'Wenlow Pass', elevation: 1873, ms: 20 },
  sedge: { name: 'Lake Sedge', elevation: 312, ms: 10 },
}

export function sendRunner(id, done) {
  const landmark = landmarks[id]
  setTimeout(() => {
    if (landmark === undefined) done(new Error(`No runner knows the way to ${id}`))
    else done(null, { id, name: landmark.name, elevation: landmark.elevation })
  }, landmark?.ms ?? 5)
}
