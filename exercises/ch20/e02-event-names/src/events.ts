// 20.2 Event names
//
// Other parts of the atlas listen for changes: on('peak:added', …). An
// event's name is a kind of landmark, a colon, and what happened to it.
// Last month the map room listened for 'peek:added' for three weeks and
// wondered why no peaks arrived: any string is accepted, and a handler for
// an event that never happens is never called.
//
//   1. Action is what can happen to a landmark: 'added' or 'removed'.
//   2. AtlasEvent is every event name: each Kind with each Action, built
//      with a template literal type. There are six.
//   3. `on` accepts only those names. Better still, its handler is given
//      the right kind of landmark: a handler for 'peak:added' receives a
//      Peak, so it can read `elevation`, and a handler for 'lake:removed'
//      receives a Lake. Make `on` generic in the kind, K, and let the
//      compiler infer K from the event's name. Extract<Landmark, { kind: K }>
//      is the landmark of that kind.
//   4. `emit` accepts an Action, not any string.
//
// The bodies do not need to change. Run main.ts: npm run field 20.2
import type { Kind, Landmark } from './landmarks.ts'
import { dispatch, register } from './registry.ts'

export type Action = string
export type AtlasEvent = string

export function on(event: AtlasEvent, handler: (landmark: Landmark) => void): void {
  register(event, handler)
}

/** Tells the listeners what happened, and returns how many were told. */
export function emit(action: Action, landmark: Landmark): number {
  return dispatch(`${landmark.kind}:${action}`, landmark)
}
