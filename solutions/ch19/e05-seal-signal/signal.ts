// 19.5 Seal: the signal, a reference solution.

/**
 * A listener takes the signal's payload, or nothing when the signal carries
 * none. The square brackets ask about T as a whole: without them the
 * question is put to each member of a union, and the answers are joined.
 */
export type Listener<T> = [T] extends [undefined] ? () => void : (payload: T) => void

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
