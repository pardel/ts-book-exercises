// The Ironfell party's scouts. You do not need to change this file.
//
// scout(id) returns a promise for a report: { id, name, elevation }.
// Each scout takes a different time to come back.
const landmarks = {
  corrin: { name: 'Mount Corrin', elevation: 2914, ms: 40 },
  harrow: { name: 'Harrow Pike', elevation: 2451, ms: 30 },
  wenlow: { name: 'Wenlow Pass', elevation: 1873, ms: 20 },
  fellmouth: { name: 'Fellmouth', elevation: 820, ms: 10 },
}

export function scout(id) {
  return new Promise((resolve, reject) => {
    const landmark = landmarks[id]
    if (landmark === undefined) {
      reject(new Error(`No scout knows the way to ${id}`))
      return
    }
    setTimeout(() => resolve({ id, name: landmark.name, elevation: landmark.elevation }), landmark.ms)
  })
}
