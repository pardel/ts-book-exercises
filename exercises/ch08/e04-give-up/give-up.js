// 8.4 Give up on a slow scout
//
// Ashby Cross is two days' walk across the Ashen Flats, and the report is
// wanted today. scoutWithin(scout, id, ms) sends a scout and waits no
// longer than `ms` milliseconds:
//
//   - it calls scout(id, { signal }) with an AbortSignal that aborts after
//     `ms` milliseconds, so that a scout who watches the signal can stop;
//   - if the report arrives in time, the promise fulfils with the report;
//   - if it does not, the promise rejects with the signal's reason (an error
//     whose name is 'TimeoutError'), even when the scout ignores the signal
//     and keeps walking;
//   - if the scout fails for a reason of its own, the promise rejects with
//     that error.
//
// As it stands, scoutWithin waits for as long as the scout takes.
// Try it with: npm run field 8.4

export function scoutWithin(scout, id, ms) {
  return scout(id)
}
