// 15.3 Erasable syntax
//
// The Coastal party wrote this class a few years ago, with its fields
// declared in the constructor's parameter list. tsc accepts it:
//
//   npx tsc -p exercises/ch15/e03-erasable-syntax
//
// Node does not: npm run field 15.3
//
// 1. In tsconfig.json, turn on the compiler option that makes tsc report
//    syntax Node cannot erase, so that the next person finds out from tsc.
//
// 2. Rewrite the constructor in the explicit form: declare each field in
//    the class body and assign it in the constructor. Keep what each
//    modifier promised: name can be read by anyone and never changes, base
//    can be read and changed by anyone, and founded cannot be reached from
//    outside the class at all. How you keep founded hidden is up to you.
//
// main.ts does not need to change.

export class FieldParty {
  private members: string[] = []

  constructor(
    public readonly name: string,
    public base: string,
    private readonly founded: number,
  ) {}

  /** Adds a member, and returns the party so that calls can be chained. */
  enlist(member: string): this {
    this.members.push(member)
    return this
  }

  describe(): string {
    return `${this.name} (${this.base}, since ${this.founded}): ${this.members.join(', ')}`
  }
}
