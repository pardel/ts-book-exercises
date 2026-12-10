// 24.2 Roll call
//
// Every evening the hall asks each station in the Northern Sounds for its
// depth reading. Some nights a relay is down. The roll call should report
// the depths that did arrive and name the stations that failed.
//
// rollCall below sends all the requests at once, which is right. But one
// failure throws away every depth, because Promise.all rejects as soon as
// one of its promises does. Rewrite it so that:
//
//   - every station is asked, at the same time, and all of them are waited
//     for, whether they succeed or fail;
//   - `depths` has the depths that arrived, in the order of `stations`;
//   - `failures` has one line for each station that failed, in the order of
//     `stations`: the station, a colon, and the reason. The reason is the
//     error's message if an Error was thrown ("Holm Sound: the relay is
//     down"), and otherwise the thrown value as text.
//
// rollCall never rejects. Narrow each result on its `status`.

export type RollCall = { depths: number[]; failures: string[] }

export async function rollCall(
  stations: string[],
  depthAt: (station: string) => Promise<number>,
): Promise<RollCall> {
  try {
    const depths = await Promise.all(stations.map((station) => depthAt(station)))
    return { depths, failures: [] }
  } catch (error) {
    return { depths: [], failures: [String(error)] }
  }
}
