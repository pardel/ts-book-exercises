// 7.2 Data beside the module
//
// The archive keeps one JSON file for each survey in the data folder next
// to this file: data/survey-1887.json, data/survey-1902.json, and more as
// the Archive office types them up. loadSurvey(year) reads one.
//
// It works when you run it from this folder:
//
//   cd exercises/ch07/e02-data-beside-the-module
//   node main.js 1887
//
// and from anywhere else it cannot find the file:
//
//   cd exercises
//   node ch07/e02-data-beside-the-module/main.js 1887
//   Error: ENOENT: no such file or directory, open 'data/survey-1887.json'
//
// A relative path given to readFileSync starts from the folder the command
// was run in, not from the folder this file is in. Fix loadSurvey so that:
//
//   - it finds the data folder next to this module, wherever node is run from
//     (import.meta.dirname is this module's folder, and join from node:path
//     puts a path together)
//   - it returns an empty array for a year that has no file, instead of
//     stopping with an error (existsSync from node:fs says whether a path
//     exists)
//
// The check adds a survey of its own to a copy of the data folder, so the
// file has to be read when loadSurvey is called.

import { readFileSync } from 'node:fs'

export function loadSurvey(year) {
  const text = readFileSync(`data/survey-${year}.json`, 'utf8')
  return JSON.parse(text)
}
