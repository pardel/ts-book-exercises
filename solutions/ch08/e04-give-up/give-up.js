// 8.4 Give up on a slow scout: a reference solution.

export function scoutWithin(scout, id, ms) {
  const signal = AbortSignal.timeout(ms)

  // A promise that never fulfils, and rejects when the signal aborts.
  const tooLate = new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason))
  })

  // Whichever settles first decides: the scout's report (or failure), or the
  // signal. A scout who watches the signal stops walking; one who does not is
  // no longer waited for.
  return Promise.race([scout(id, { signal }), tooLate])
}
