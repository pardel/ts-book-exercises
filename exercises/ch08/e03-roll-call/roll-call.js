// 8.3 Who did not come back
//
// rollCall(ids, scout) sends every scout at once and returns a promise for
// the day's roll: the reports of the scouts who came back, and the scouts
// who did not, with the reason each one gave.
//
//   await rollCall(['corrin', 'harrow', 'wenlow', 'ashby'], scout)
//
//   {
//     reports: [
//       { id: 'corrin', name: 'Mount Corrin', elevation: 2914 },
//       { id: 'wenlow', name: 'Wenlow Pass', elevation: 1873 },
//     ],
//     missing: [
//       { id: 'harrow', reason: 'Rockfall on the east ridge' },
//       { id: 'ashby', reason: 'The ferry was not running' },
//     ],
//   }
//
// Both lists are in the order of `ids`. A `reason` is the message of the
// error the scout's promise rejected with. One scout failing must not lose
// the others' reports: as it stands, rollCall rejects as soon as any scout
// does. Try it with: npm run field 8.3

export async function rollCall(ids, scout) {
  const reports = await Promise.all(ids.map((id) => scout(id)))
  return { reports, missing: [] }
}
