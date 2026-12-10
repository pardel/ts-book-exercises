// The inside of the emitter: a list of handlers for each event name. It
// works with any text, which is the problem that events.ts is there to
// solve. You do not need to change this file.
import type { Landmark } from './landmarks.ts'

// A handler for any kind of landmark. `never` here means "we do not know
// which kind of landmark this handler takes", so nothing can be passed to
// it without the cast in dispatch.
type StoredHandler = (landmark: never) => void

const handlers = new Map<string, StoredHandler[]>()

export function register(event: string, handler: StoredHandler): void {
  handlers.set(event, [...(handlers.get(event) ?? []), handler])
}

/** Calls every handler for the event, and returns how many there were. */
export function dispatch(event: string, landmark: Landmark): number {
  const list = handlers.get(event) ?? []
  for (const handler of list) (handler as (landmark: Landmark) => void)(landmark)
  return list.length
}
