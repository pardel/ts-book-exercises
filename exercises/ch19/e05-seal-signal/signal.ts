// 19.5 Seal: the signal
//
// atlas tells its users when something happens, through a Signal. The
// Instrument room's Listener type asks whether a signal has a payload, and
// gives the listener a parameter only if it has. The Ironfell party
// registered a listener that only understands peaks on a signal that also
// carries lakes. tsc accepted it, and the first lake stopped the survey:
//
//   npm run field 19.5
//
// One line of this file is wrong. Fix it, so that the listener of a
// Signal<Peak | Lake> is one function that takes a Peak | Lake, and the
// listener of a signal with no payload still takes nothing.
//
// tsc will then point at the listener in main.ts, which was wrong all
// along. Correct that as well: it should print a lake as "Lake Sedge: 41 km²".
//
//   npx tsc -p exercises/ch19/e05-seal-signal

/** A listener takes the signal's payload, or nothing when the signal carries none. */
export type Listener<T> = T extends undefined ? () => void : (payload: T) => void

/** Something that happens in the atlas, and the listeners that want to hear of it. */
export class Signal<T = undefined> {
  #listeners: Listener<T>[] = []

  on(listener: Listener<T>): void {
    this.#listeners.push(listener)
  }

  emit(payload: T): void {
    for (const listener of this.#listeners) listener(payload)
  }
}
