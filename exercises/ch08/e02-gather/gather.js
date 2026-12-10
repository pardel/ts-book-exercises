// 8.2 Gather in parallel
//
// gather(ids, scout) sends a scout to each landmark and returns a promise
// for their reports, in the order of `ids`. `scout` is a function that takes
// an id and returns a promise for a report.
//
// It works, and it is slow: it waits for each scout to come back before it
// sends the next one. Four scouts who need 40, 30, 20 and 10 ms take 100 ms
// between them. Change it so that:
//
//   - every scout has been sent before the first one is back;
//   - the reports are still in the order of `ids`, whoever comes back first;
//   - if a scout fails, the promise gather returned rejects with that error.
//
// main.js prints the reports and how long they took: npm run field 8.2

export async function gather(ids, scout) {
  const reports = []
  for (const id of ids) {
    reports.push(await scout(id))
  }
  return reports
}
