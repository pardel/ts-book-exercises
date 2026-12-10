// 15.3 Erasable syntax: a reference solution.

export class FieldParty {
  // Each field is declared here and assigned in the constructor. It is
  // three lines longer than the parameter properties were, and every line
  // of it is JavaScript once the types are erased.
  readonly name: string
  base: string
  #founded: number
  #members: string[] = []

  constructor(name: string, base: string, founded: number) {
    this.name = name
    this.base = base
    this.#founded = founded
  }

  /** Adds a member, and returns the party so that calls can be chained. */
  enlist(member: string): this {
    this.#members.push(member)
    return this
  }

  describe(): string {
    return `${this.name} (${this.base}, since ${this.#founded}): ${this.#members.join(', ')}`
  }
}
