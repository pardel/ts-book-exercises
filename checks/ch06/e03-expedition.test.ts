import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch06/e03-expedition'

function show(value: unknown): string {
  if (value === undefined) return 'undefined'
  if (typeof value === 'number') return String(value)
  try {
    return JSON.stringify(value)
  } catch {
    // An object that refers to itself has no JSON form.
    return String(value)
  }
}

async function setUp() {
  const module = await load(dir, 'expedition.js')
  const Expedition = exported<any>(module, 'Expedition', 'expedition.js')
  const WinterExpedition = exported<any>(module, 'WinterExpedition', 'expedition.js')
  const { Route } = await load(dir, 'route.js')
  const { Ledger } = await load(dir, 'ledger.js')
  const wenlow = () => new Route('Fellmouth', 'Wenlow Pass', [9.6, 11.8])
  /** A winter expedition, or a failed check that says why it could not be made. */
  const winterOn = (route: unknown) => {
    mark(Object.getPrototypeOf(WinterExpedition) === Expedition, 'WinterExpedition should extend Expedition: class WinterExpedition extends Expedition { … }')
    try {
      return new WinterExpedition('Harrow ascent', route, 'the Fellmouth guides')
    } catch (error) {
      mark(false, `new WinterExpedition('Harrow ascent', route, 'the Fellmouth guides') threw: ${(error as Error).message}\nA subclass's constructor must call super(…) before it uses this.`)
    }
  }
  return { Expedition, WinterExpedition, Route, Ledger, wenlow, winterOn }
}

test('6.3 an expedition has a name, a route and a ledger of its own', async () => {
  const { Expedition, Route, Ledger, wenlow } = await setUp()
  const route = wenlow()
  const survey = new Expedition('Wenlow survey', route)
  mark(survey.name === 'Wenlow survey', `new Expedition('Wenlow survey', route).name should be "Wenlow survey", and it is ${show(survey.name)}. The constructor stores what it is given: this.name = name`)
  mark(survey.route === route, 'survey.route should be the very Route the expedition was given, and it is not. Store it as it is: this.route = route')
  mark(survey.ledger instanceof Ledger, `survey.ledger should be a Ledger made with new Ledger(), and it is ${show(survey.ledger)}.`)
  mark(survey.ledger.total === 0, 'A new expedition should start with an empty ledger.')

  const other = new Expedition('Sedge soundings', new Route('Tamsin', 'Lake Sedge', [14.5]))
  mark(other.ledger !== survey.ledger, 'Two expeditions share one ledger. Each needs a new Ledger() of its own, made in the constructor or as a field.')

  mark(!(survey instanceof Ledger) && !(survey instanceof Route), 'An expedition has a ledger and a route. It should not be one: Expedition extends nothing.')
})

test('6.3 an expedition spends through its ledger', async () => {
  const { Expedition, wenlow } = await setUp()
  const survey = new Expedition('Wenlow survey', wenlow())
  mark(typeof survey.spend === 'function', 'An expedition should have a spend method: spend(item, cost) { … }')
  const paid = survey.spend('Mule hire', 42)
  mark(paid === true, `survey.spend('Mule hire', 42) should return true, which is what the ledger's add returns, and it returns ${show(paid)}. Did spend return the result of this.ledger.add(…)?`)
  mark(survey.ledger.total === 42, `After survey.spend('Mule hire', 42), survey.ledger.total should be 42, and it is ${show(survey.ledger.total)}. spend passes the entry on: this.ledger.add(item, cost)`)
  const refused = survey.spend('Refund', -5)
  mark(refused === false, `survey.spend('Refund', -5) should return false, because the ledger refuses it, and it returns ${show(refused)}.`)
  mark(typeof survey.cost !== 'function', 'survey.cost should be read without parentheses, and it is a method. Write it as a getter: get cost() { … }')
  mark(survey.cost === 42, `survey.cost should be the ledger's total, 42, and it is ${show(survey.cost)}.`)
})

test('6.3 an expedition summarises itself', async () => {
  const { Expedition, wenlow } = await setUp()
  const survey = new Expedition('Wenlow survey', wenlow())
  mark(typeof survey.summary === 'function', 'An expedition should have a summary method.')
  const empty = survey.summary()
  mark(empty === 'Wenlow survey: Fellmouth to Wenlow Pass, 21.4 km, 0 crowns', `Before anything is spent, survey.summary() should be\n  Wenlow survey: Fellmouth to Wenlow Pass, 21.4 km, 0 crowns\nand it is\n  ${empty}${String(empty).includes('[object Object]') ? '\n[object Object] is what an object without a toString of its own turns into. The Route has one; is that what is in the template?' : ''}`)
  survey.spend('Mule hire', 42)
  survey.spend('Rope, 60 m', 18)
  const got = survey.summary()
  mark(got === 'Wenlow survey: Fellmouth to Wenlow Pass, 21.4 km, 60 crowns', `After spending 42 and 18 crowns, survey.summary() should be\n  Wenlow survey: Fellmouth to Wenlow Pass, 21.4 km, 60 crowns\nand it is\n  ${got}`)
})

test('6.3 a winter expedition is an expedition with a guide', async () => {
  const { Expedition, WinterExpedition, Ledger, wenlow, winterOn } = await setUp()
  const route = wenlow()
  const winter = winterOn(route)
  mark(winter instanceof Expedition, 'A WinterExpedition should be an instance of Expedition.')
  mark(winter.name === 'Harrow ascent' && winter.route === route, `A winter expedition should have the name and route it was given, and it has name: ${show(winter.name)}${winter.route === route ? '' : ' and a different route'}. Pass them up to Expedition's constructor: super(name, route)`)
  mark(winter.guide === 'the Fellmouth guides', `winter.guide should be "the Fellmouth guides", and it is ${show(winter.guide)}.`)
  mark(winter.ledger instanceof Ledger, 'A winter expedition should have a ledger, which it gets from Expedition.')

  mark(!Object.hasOwn(WinterExpedition.prototype, 'spend') && !Object.hasOwn(WinterExpedition.prototype, 'cost'), 'WinterExpedition has a spend or a cost of its own. It inherits both from Expedition: leave them out of the subclass.')
  mark(winter.spend('Ice axes', 30) === true && winter.cost === 30, `winter.spend('Ice axes', 30) should work as it does for any expedition, and leave winter.cost at 30. It is ${show(winter.cost)}.`)
})

test('6.3 a winter expedition builds its summary on the expedition\'s', async () => {
  const { Expedition, wenlow, winterOn } = await setUp()
  const winter = winterOn(wenlow())
  mark(typeof winter.spend === 'function' && typeof winter.summary === 'function', 'A winter expedition should have spend and summary: spend inherited from Expedition, and a summary of its own.')
  winter.spend('Ice axes', 30)
  const got = winter.summary()
  mark(got === 'Harrow ascent: Fellmouth to Wenlow Pass, 21.4 km, 30 crowns, guided by the Fellmouth guides', `winter.summary() should be\n  Harrow ascent: Fellmouth to Wenlow Pass, 21.4 km, 30 crowns, guided by the Fellmouth guides\nand it is\n  ${got}`)

  // Change Expedition's summary, and see whether the subclass notices.
  const original = Expedition.prototype.summary
  Expedition.prototype.summary = function () {
    return 'A changed summary'
  }
  try {
    const changed = winter.summary()
    mark(changed === 'A changed summary, guided by the Fellmouth guides', "WinterExpedition's summary repeats the text of Expedition's summary instead of calling it. When Expedition's summary changes, the winter one should follow: build it on super.summary().")
  } finally {
    Expedition.prototype.summary = original
  }
})
