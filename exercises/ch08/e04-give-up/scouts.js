// Two kinds of scout. You do not need to change this file.
//
// Both take an id and an options object, and return a promise for a report:
// { id, name, elevation }.
const landmarks = {
  fellmouth: { name: 'Fellmouth', elevation: 820, ms: 15 },
  ashby: { name: 'Ashby Cross', elevation: 610, ms: 400 },
}

// A scout who carries a signal lamp: when the signal aborts, the scout
// stops walking and the promise rejects with the signal's reason.
export function scout(id, { signal } = {}) {
  return new Promise((resolve, reject) => {
    const landmark = landmarks[id]
    const timer = setTimeout(() => resolve({ id, name: landmark.name, elevation: landmark.elevation }), landmark.ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

// A scout who never looks back: the signal is ignored, and the report
// arrives when it arrives.
export function stubbornScout(id) {
  return new Promise((resolve) => {
    const landmark = landmarks[id]
    setTimeout(() => resolve({ id, name: landmark.name, elevation: landmark.elevation }), landmark.ms)
  })
}
