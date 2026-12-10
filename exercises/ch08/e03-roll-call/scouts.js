// The Ironfell party's scouts, on a bad day. You do not need to change
// this file.
//
// scout(id) returns a promise for a report: { id, name, elevation }.
// Two of today's scouts do not get there.
const landmarks = {
  corrin: { name: 'Mount Corrin', elevation: 2914, ms: 40 },
  harrow: { failure: 'Rockfall on the east ridge', ms: 30 },
  wenlow: { name: 'Wenlow Pass', elevation: 1873, ms: 20 },
  ashby: { failure: 'The ferry was not running', ms: 10 },
}

export function scout(id) {
  return new Promise((resolve, reject) => {
    const landmark = landmarks[id]
    if (landmark === undefined) {
      reject(new Error(`No scout knows the way to ${id}`))
      return
    }
    setTimeout(() => {
      if (landmark.failure) reject(new Error(landmark.failure))
      else resolve({ id, name: landmark.name, elevation: landmark.elevation })
    }, landmark.ms)
  })
}
