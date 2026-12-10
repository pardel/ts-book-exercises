// 6.3 The expedition
//
// An expedition has a name, a route and a ledger. Read route.js and
// ledger.js first: both classes are finished, and you will use them as they
// are. Then write two classes here.
//
// 1. Expedition is composed of the other two. It HAS a route and a ledger;
//    it does not extend either.
//
//      const route = new Route('Fellmouth', 'Wenlow Pass', [9.6, 11.8])
//      const survey = new Expedition('Wenlow survey', route)
//
//      survey.name                      'Wenlow survey'
//      survey.route                     the route it was given
//      survey.ledger                    a new, empty Ledger of its own
//      survey.spend('Mule hire', 42)    passes the entry to its ledger, and
//                                       returns what the ledger's add returns
//      survey.cost                      a getter: the ledger's total
//      survey.summary()                 'Wenlow survey: Fellmouth to Wenlow Pass, 21.4 km, 42 crowns'
//
//    A Route knows how to describe itself: `${route}` calls its toString.
//
// 2. WinterExpedition extends Expedition. A winter expedition is an
//    expedition in every way, and it also has a guide.
//
//      const winter = new WinterExpedition('Harrow ascent', route, 'the Fellmouth guides')
//
//      winter.guide                     'the Fellmouth guides'
//      winter.spend('Ice axes', 30)     inherited: do not write it again
//      winter.summary()                 the Expedition's summary, then ', guided by the Fellmouth guides'
//
//    Its constructor passes the name and route up with super(…), and its
//    summary builds on super.summary().
//
// main.js sets out with both: npm run field 6.3

import { Ledger } from './ledger.js'

export class Expedition {
  // Replace this comment.
}

export class WinterExpedition {
  // Replace this comment, and add what is missing from the line above.
}
