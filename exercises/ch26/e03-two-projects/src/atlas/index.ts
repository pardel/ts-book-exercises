// The atlas project. It imports the units project, so it can only be
// built after it.
import { feet } from '../units/index.ts'

export function describe(name: string, elevation: number): string {
  return `${name}: ${elevation} m (${feet(elevation)} ft)`
}
