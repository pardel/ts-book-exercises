// 18.1 One source of truth
//
// Three types describe a landmark at three moments: the draft a field party
// fills in, the summary sent to other guilds, and the published record.
// Each was copied from Landmark by hand, and each has drifted. When Landmark
// gained `surveyedBy` in the spring, nobody told the draft. The summary
// thinks a kind is any text. One property of the published record can still
// be changed.
//
// Replace the three interfaces with types computed from Landmark, so that
// the next change to Landmark reaches them without anyone remembering:
//
//   - LandmarkDraft: every property of a Landmark, all of them optional
//     except `name`, which a draft must have.
//   - LandmarkSummary: only `id`, `name` and `kind`.
//   - PublishedLandmark: every property of a Landmark, all of them readonly.
//
// Then make the two functions keep the promises their types make:
//
//   - summarise returns an object with those three properties and no
//     others. (Today the whole landmark goes out to the other guilds.)
//   - publish returns a frozen copy, and leaves the landmark it was given
//     alone. Object.freeze is enough: the position inside need not be frozen.
//
// The check also tries your types against a copy of landmark.ts in which
// Landmark has changed. Types that were typed out again will not follow it.
//
//   npx tsc -p exercises/ch18/e01-one-source
import type { GridPoint, Kind, Landmark } from './landmark.ts'

export interface LandmarkDraft {
  name: string
  id?: string
  kind?: string
  position?: GridPoint
  elevation?: number
}

export interface LandmarkSummary {
  id: string
  name: string
  kind: string
}

export interface PublishedLandmark {
  readonly id: string
  readonly name: string
  readonly kind: Kind
  readonly position: GridPoint
  elevation: number
  readonly surveyedBy: string
}

export function summarise(landmark: Landmark): LandmarkSummary {
  return landmark
}

export function publish(landmark: Landmark): PublishedLandmark {
  return landmark
}
