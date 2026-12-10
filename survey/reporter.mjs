// A Vitest reporter for the survey board and for `npm run verify`.
//
// It writes one line of JSON per run: which check files passed. A check has
// passed when every test in it passed AND nothing went wrong outside a test
// while it ran. Vitest's own JSON reporter leaves the second half out: a
// promise that rejects with nobody listening makes `vitest run` exit with 1,
// and the JSON still says "passed". The board reads this file instead, so it
// agrees with what `npm run check` tells you.
//
// The file to write is named in the SURVEY_REPORT environment variable.
import { writeFileSync } from 'node:fs'

export default class SurveyReporter {
  onTestRunEnd(testModules, unhandledErrors) {
    const results = new Map()
    for (const module of testModules) results.set(module.moduleId, module.ok())
    // An error outside a test names the check file that was running. One
    // that names no file cannot be pinned on a check, so it is only counted.
    let unpinned = 0
    for (const error of unhandledErrors) {
      const file = error?.VITEST_TEST_PATH
      if (file && results.has(file)) results.set(file, false)
      else unpinned += 1
    }
    const report = {
      testResults: [...results].map(([name, passed]) => ({ name, status: passed ? 'passed' : 'failed' })),
      unpinned,
    }
    if (process.env.SURVEY_REPORT) writeFileSync(process.env.SURVEY_REPORT, JSON.stringify(report))
  }
}
