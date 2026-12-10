// 6.3 The expedition: a reference solution.

import { Ledger } from './ledger.js'

// Composition: an expedition has a route and a ledger, and uses them through
// the few methods it needs. It does not become either of them.
export class Expedition {
  // A field, so every expedition gets a new ledger of its own.
  ledger = new Ledger()

  constructor(name, route) {
    this.name = name
    this.route = route
  }

  spend(item, cost) {
    return this.ledger.add(item, cost)
  }

  get cost() {
    return this.ledger.total
  }

  summary() {
    // `${this.route}` calls the route's toString.
    return `${this.name}: ${this.route}, ${this.cost} crowns`
  }
}

// Inheritance: a winter expedition is an expedition, with one thing added.
export class WinterExpedition extends Expedition {
  constructor(name, route, guide) {
    // super(…) runs Expedition's constructor. It must come before `this`.
    super(name, route)
    this.guide = guide
  }

  summary() {
    return `${super.summary()}, guided by ${this.guide}`
  }
}
