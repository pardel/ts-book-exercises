// Describes the Coastal party. You do not need to change this file.
import { FieldParty } from './party.ts'

const party = new FieldParty('Coastal party', 'Saltreach Head', 1911)
party.enlist('a surveyor').enlist('a chain bearer').enlist('a cook')
console.log(party.describe())

party.base = 'Greywater Mouth'
console.log(party.describe())
