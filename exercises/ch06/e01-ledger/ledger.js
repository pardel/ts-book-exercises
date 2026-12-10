// 6.1 The ledger
//
// Every expedition keeps a ledger of what it spends, in crowns. Write the
// class `Ledger`, so that this works:
//
//   const ledger = new Ledger()
//   ledger.add('Rope, 60 m', 18)    returns true: the entry is recorded
//   ledger.add('Mule hire', 42)     returns true
//   ledger.total                    60, with no parentheses: it is a getter
//   ledger.entries                  [{ item: 'Rope, 60 m', cost: 18 },
//                                    { item: 'Mule hire', cost: 42 }]
//
// add refuses what the bursar would refuse. It returns false, and records
// nothing, when:
//
//   - the item is not a string, or is the empty string
//   - the cost is not a number, is NaN, or is less than 0
//     (a cost of 0 is fine: the Fellmouth guides lend rope for nothing)
//
// Nothing outside the class may change the ledger except by calling add:
//
//   - the entries live in a private field, #entries
//   - the `entries` getter hands out copies: a new array holding a copy of
//     each entry, so that nothing done to them reaches the ledger
//   - total and entries are getters with no setters
//
// main.js fills a ledger in and prints it: npm run field 6.1

export class Ledger {
  // Replace this comment with the fields, methods and getters.
}
