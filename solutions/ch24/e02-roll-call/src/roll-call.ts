// 24.2 Roll call: a reference solution.

export type RollCall = { depths: number[]; failures: string[] }

export async function rollCall(
  stations: string[],
  depthAt: (station: string) => Promise<number>,
): Promise<RollCall> {
  // allSettled waits for every promise and never rejects. Its results are
  // in the order of the promises, whatever order they settled in.
  const results = await Promise.allSettled(stations.map((station) => depthAt(station)))
  const call: RollCall = { depths: [], failures: [] }
  for (const [index, result] of results.entries()) {
    if (result.status === 'fulfilled') {
      // Narrowed to PromiseFulfilledResult<number>: there is a value.
      call.depths.push(result.value)
    } else {
      // Narrowed to PromiseRejectedResult. Its reason is `any`, so treat it
      // as the unknown it is.
      const reason: unknown = result.reason
      const message = reason instanceof Error ? reason.message : String(reason)
      call.failures.push(`${stations[index]}: ${message}`)
    }
  }
  return call
}
