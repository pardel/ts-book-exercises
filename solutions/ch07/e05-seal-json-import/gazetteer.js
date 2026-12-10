// 7.5 Seal: the gazetteer. A reference solution.

// The import attribute tells Node what the file is expected to be. Bundlers
// accept it too, so this one line works in both.
import landmarks from './landmarks.json' with { type: 'json' }

export function entry(landmark) {
  return `${landmark.name} (${landmark.kind}), ${landmark.east.toFixed(1)} E ${landmark.north.toFixed(1)} N`
}

// The index, in name order. The copy matters: every module that imports
// landmarks.json gets this same array, and sort works in place.
export function gazetteer() {
  const sorted = [...landmarks].sort((a, b) => a.name.localeCompare(b.name))
  return sorted.map(entry)
}
