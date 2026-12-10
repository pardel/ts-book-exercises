// 20.2 Event names
import type { Kind, Landmark } from './landmarks.ts'
import { dispatch, register } from './registry.ts'

export type Action = 'added' | 'removed'

// Three kinds times two actions: six event names.
export type AtlasEvent = `${Kind}:${Action}`

// The event's type has a hole, K, where the kind goes. From 'peak:added'
// the compiler infers K = 'peak', and the handler's parameter follows.
// A name that fits no kind leaves K with nothing to be, and is rejected.
export function on<K extends Kind>(
  event: `${K}:${Action}`,
  handler: (landmark: Extract<Landmark, { kind: K }>) => void,
): void {
  register(event, handler)
}

/** Tells the listeners what happened, and returns how many were told. */
export function emit(action: Action, landmark: Landmark): number {
  return dispatch(`${landmark.kind}:${action}`, landmark)
}
