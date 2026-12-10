// Tries three readings. You do not need to change this file.
import { readingFor, SurveyError } from './survey-error.js'

const readings = {
  corrin: '{ "elevation": 2914 }',
  harrow: '{ elevation: 2451 }',
  sedge: '{ "elevaton": 312 }',
}

for (const [id, text] of Object.entries(readings)) {
  try {
    console.log(`${id}: ${readingFor(id, text)} m`)
  } catch (error) {
    // Anything that is not a SurveyError is a bug, and is not ours to hide.
    if (!(error instanceof SurveyError)) throw error
    console.log(`${error.name} (${error.landmark}): ${error.message}`)
    if (error.cause) console.log(`  cause: ${error.cause.message}`)
  }
}
