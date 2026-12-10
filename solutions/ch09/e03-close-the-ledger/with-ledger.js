// 9.3 Close the ledger: a reference solution.

export async function withLedger(ledger, work) {
  ledger.open()
  try {
    // `return await`, not `return`: the await keeps the function inside the
    // try until the work has finished, so the ledger stays open until then.
    return await work(ledger)
  } finally {
    // Runs after a return and after a throw. There is no catch, so an error
    // carries on to the caller once the ledger is closed.
    ledger.close()
  }
}
