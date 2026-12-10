// 17.2 A registry of anything
//
// LandmarkRegistry keeps the atlas's landmarks by id. The Ironfell party
// wants the same thing for routes, and has started copying the class.
// Stop them: turn it into one generic class, Registry<T>, that holds items
// of any type with an `id: string`.
//
//   - new Registry<Landmark>() holds landmarks, new Registry<Route>() holds
//     routes, and a Registry<number> is an error.
//   - add(item) stores an item and returns the registry, so that calls can
//     be chained. Adding an id that is already there throws an Error whose
//     message names the id.
//   - get(id) returns the item, or undefined.
//   - all() returns an array of the items, in the order they were added.
//   - size is the number of items (a getter, like a Map's).
//
// Export the class as Registry. This file should no longer need to import
// Landmark at all.
//
//   npx tsc -p exercises/ch17/e02-registry
import type { Landmark } from './data.ts'

export class LandmarkRegistry {
  #items = new Map<string, Landmark>()

  add(landmark: Landmark): this {
    this.#items.set(landmark.id, landmark)
    return this
  }

  get(id: string): Landmark | undefined {
    return this.#items.get(id)
  }

  all(): Landmark[] {
    return [...this.#items.values()]
  }
}
