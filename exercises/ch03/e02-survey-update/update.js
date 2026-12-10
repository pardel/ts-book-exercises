// 3.2 A survey update
//
// The 1994 survey measured some landmarks again. applyUpdate(archive, id,
// changes) returns a new archive: an array with the same landmarks in the
// same order, except that the landmark with that id has the changes applied.
//
//   const archive = [
//     { id: 'corrin', name: 'Mount Corrin', elevation: 2910 },
//     { id: 'sedge', name: 'Lake Sedge', elevation: 312 },
//   ]
//   applyUpdate(archive, 'corrin', { elevation: 2914, surveyed: 1994 })
//
// returns
//
//   [
//     { id: 'corrin', name: 'Mount Corrin', elevation: 2914, surveyed: 1994 },
//     { id: 'sedge', name: 'Lake Sedge', elevation: 312 },
//   ]
//
// The archive it was given must not change: not the array, and not any
// landmark in it. Other surveyors are still reading that one.
//
// If no landmark has the id, the new archive has the same landmarks as
// the old one.
//
// main.js applies an update and prints both archives: npm run field 3.2

export function applyUpdate(archive, id, changes) {
  // Replace this line.
  return archive
}
