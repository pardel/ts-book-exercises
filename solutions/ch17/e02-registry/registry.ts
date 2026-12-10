// 17.2 A registry of anything: a reference solution.

/** Items of one type, kept by id. `T` is fixed when the registry is made. */
export class Registry<T extends { id: string }> {
  #items = new Map<string, T>()

  add(item: T): this {
    if (this.#items.has(item.id)) throw new Error(`The registry already has an item with the id ${item.id}.`)
    this.#items.set(item.id, item)
    return this
  }

  get(id: string): T | undefined {
    return this.#items.get(id)
  }

  all(): T[] {
    return [...this.#items.values()]
  }

  get size(): number {
    return this.#items.size
  }
}
