// 18.1 One source of truth: a reference solution.
import type { Landmark } from './landmark.ts'

/** Everything optional, and then `name` put back as required. */
export type LandmarkDraft = Partial<Landmark> & Pick<Landmark, 'name'>

export type LandmarkSummary = Pick<Landmark, 'id' | 'name' | 'kind'>

export type PublishedLandmark = Readonly<Landmark>

export function summarise(landmark: Landmark): LandmarkSummary {
  return { id: landmark.id, name: landmark.name, kind: landmark.kind }
}

export function publish(landmark: Landmark): PublishedLandmark {
  return Object.freeze({ ...landmark })
}
