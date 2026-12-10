// 8.3 Who did not come back: a reference solution.

export async function rollCall(ids, scout) {
  // allSettled never rejects. It waits for every promise, and its results
  // are in the order of the promises it was given, so results[i] belongs
  // to ids[i].
  const results = await Promise.allSettled(ids.map((id) => scout(id)))

  const reports = []
  const missing = []
  results.forEach((result, i) => {
    if (result.status === 'fulfilled') reports.push(result.value)
    else missing.push({ id: ids[i], reason: result.reason.message })
  })
  return { reports, missing }
}
