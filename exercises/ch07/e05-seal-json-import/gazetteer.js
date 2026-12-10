// 7.5 Seal: the gazetteer
//
// The Archive office's gazetteer, as submitted for the Guild's seal. It was
// written for the atlas viewer, where a bundler builds it, and it has run
// there for a month. The print room ran it with Node (npm run field 7.5) to
// set the index of the printed atlas, and Node stopped before the first line:
//
//   TypeError [ERR_IMPORT_ATTRIBUTE_MISSING]: Module "file:///…/landmarks.json"
//   needs an import attribute of "type: json"
//
// Fix the line that is wrong, so that main.js prints the index:
//
//   Harrow Pike (peak), 78.9 E 55.3 N
//   Lake Sedge (lake), 52.7 E 44.9 N
//   Lantern Quay (settlement), 12.0 E 48.5 N
//   Mount Corrin (peak), 86.2 E 61.0 N
//   Wenlow Pass (pass), 81.5 E 58.1 N
//
// The gazetteer must go on working in the bundler, so it still imports the
// landmarks: it does not read the file with node:fs.

import landmarks from './landmarks.json'

export function entry(landmark) {
  return `${landmark.name} (${landmark.kind}), ${landmark.east.toFixed(1)} E ${landmark.north.toFixed(1)} N`
}

// The index, in name order. The copy matters: every module that imports
// landmarks.json gets this same array, and sort works in place.
export function gazetteer() {
  const sorted = [...landmarks].sort((a, b) => a.name.localeCompare(b.name))
  return sorted.map(entry)
}
