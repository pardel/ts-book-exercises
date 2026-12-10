// 9.3 Close the ledger
//
// A ledger left open overnight is ruined by the damp. withLedger(ledger, work)
// opens the ledger, calls work(ledger), waits for it to finish, closes the
// ledger and returns what the work returned. `work` may be an async function.
//
// It does all of that when the work succeeds. When the work throws, or the
// promise it returned rejects, the ledger is left open. Change it so that:
//
//   - the ledger is closed whatever happens, once, and only after the work
//     has finished;
//   - when the work succeeds, the promise withLedger returned fulfils with
//     the work's result;
//   - when the work fails, that promise rejects with the same error. Do not
//     hide it: the caller needs to know that the entry was not made.
//
// main.js makes one entry that works and one that does not: npm run field 9.3

export async function withLedger(ledger, work) {
  ledger.open()
  const result = await work(ledger)
  ledger.close()
  return result
}
