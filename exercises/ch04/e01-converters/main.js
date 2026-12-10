// Uses two converters and two odometers. You do not need to change this file.
import { makeConverter, makeOdometer } from './convert.js'

const toFeet = makeConverter(3.28084)
const chainsToMetres = makeConverter(20.1168, 1)
console.log('Mount Corrin:', toFeet(2914), 'ft')
console.log('Ten chains:', chainsToMetres(10), 'm')

const eastern = makeOdometer()
const coastal = makeOdometer()
eastern(3.5)
eastern(2)
coastal(11.25)
console.log('Eastern party:', eastern(), 'km')
console.log('Coastal party:', coastal(), 'km')
