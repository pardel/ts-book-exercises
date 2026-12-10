// The Coastal party's scouts. You do not need to change this file.
//
// ask(id) sends a scout to a landmark and returns a promise for the reading:
// { id, name, elevation }. The scouts with the furthest to walk answer last.
const readings = {
  saltreach: { name: 'Saltreach Head', elevation: 38, ms: 45 },
  greymouth: { name: 'Greywater Mouth', elevation: 0, ms: 30 },
  quay: { name: 'Lantern Quay', elevation: 4, ms: 15 },
}

export function ask(id) {
  return new Promise((resolve, reject) => {
    const reading = readings[id]
    if (reading === undefined) {
      reject(new Error(`No scout knows the way to ${id}`))
      return
    }
    setTimeout(() => resolve({ id, name: reading.name, elevation: reading.elevation }), reading.ms)
  })
}
