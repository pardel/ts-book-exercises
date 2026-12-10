// 7.2 Data beside the module: a reference solution.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export function loadSurvey(year) {
  // import.meta.dirname is the folder this module is in. It does not change
  // with the folder the command was run from, which is what a bare relative
  // path would start at.
  const path = join(import.meta.dirname, 'data', `survey-${year}.json`)
  if (!existsSync(path)) return []
  return JSON.parse(readFileSync(path, 'utf8'))
}
