// Sets out with two expeditions. You do not need to change this file.
import { Expedition, WinterExpedition } from './expedition.js'
import { Route } from './route.js'

const survey = new Expedition('Wenlow survey', new Route('Fellmouth', 'Wenlow Pass', [9.6, 11.8]))
survey.spend('Mule hire', 42)
survey.spend('Rope, 60 m', 18)
console.log(survey.summary())

const winter = new WinterExpedition('Harrow ascent', new Route('Fellmouth', 'Harrow Pike', [8.7, 6.4, 2.1]), 'the Fellmouth guides')
winter.spend('Ice axes', 30)
console.log(winter.summary())
console.log('A winter expedition is an expedition:', winter instanceof Expedition)
