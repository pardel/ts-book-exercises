// Prints the settings for three surveys. You do not need to change this file.
import { surveySettings } from './settings.js'

console.log('No options:')
console.log(surveySettings())

console.log('Greywater Mouth, at sea level, in whole metres:')
console.log(surveySettings({ label: 'Greywater Mouth', surface: 0, decimals: 0 }))

console.log('Lake Sedge, from its own origin:')
console.log(surveySettings({ label: '', correctForTide: false, origin: { east: 52.7 } }))
