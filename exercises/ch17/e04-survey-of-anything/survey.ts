// 17.4 A survey of anything
//
// A survey is a region, the party that surveyed it, and the items it found.
// So far the type only knows about landmarks, and the Northern Sounds party
// has soundings to file, and the Ironfell party a survey of peaks with the
// year each was first climbed.
//
//   1. Make Survey generic in the type of its items. A plain `Survey`, with
//      no type argument, should still mean a survey of landmarks.
//   2. Export a generic type Summary<T>: `region` (text), `count` (a number)
//      and `highest` (a T, or undefined for an empty survey).
//   3. Make summarise generic. It accepts a survey of anything that has an
//      `elevation: number`, and returns a Summary of that same type: the
//      summary of a Survey<Peak> has a Peak as its highest item, not a
//      Landmark and not a bare { elevation: number }.
//   4. Write mapSurvey(survey, change): the same region and party, with
//      every item replaced by what `change` returns for it. The result is a
//      Survey of whatever type `change` returns. Do not alter the survey
//      that was passed in.
//
//   npx tsc -p exercises/ch17/e04-survey-of-anything
//   npm run field 17.4
import type { Landmark } from './data.ts'

export interface Survey {
  region: string
  party: string
  items: Landmark[]
}

export function summarise(survey: Survey) {
  let highest: Landmark | undefined
  for (const item of survey.items) {
    if (!highest || item.elevation > highest.elevation) highest = item
  }
  return { region: survey.region, count: survey.items.length, highest }
}
