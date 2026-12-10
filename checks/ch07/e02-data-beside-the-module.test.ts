import { test } from 'vitest'
import { node, reason } from '../support/ch07.ts'
import { copyExercise, mark } from '../support/survey.ts'

const dir = 'exercises/ch07/e02-data-beside-the-module'

const SURVEY_1887 = ['Survey of 1887: 3 landmarks', '  Mount Corrin, 9560 ft', '  Harrow Pike, 8041 ft', '  Lake Sedge, 1024 ft']

function sameLines(got: string[], want: string[], how: string) {
  want.forEach((line, i) => {
    mark(got[i] === line, `${how}, line ${i + 1} should be\n  ${line}\nand it is\n  ${got[i] ?? '(nothing)'}`)
  })
}

test('7.2 loadSurvey still works from the exercise folder', () => {
  const { lines, stderr, status } = node(dir, 'main.js', { args: ['1887'] })
  mark(status === 0, `node main.js 1887, run in the exercise folder, stopped with:\n  ${reason(stderr)}`)
  sameLines(lines, SURVEY_1887, 'Run in the exercise folder')
})

test('7.2 loadSurvey finds its data when node is run from another folder', () => {
  // The same command, run from the top of the course instead.
  const { lines, stderr, status } = node(dir, 'main.js', { cwd: '.', args: ['1887'] })
  mark(
    status === 0,
    `Run from another folder (node ${dir}/main.js 1887, from the top of the course), it stops with:\n  ${reason(stderr)}\n${/ENOENT/.test(stderr) ? 'A relative path given to readFileSync starts at the folder the command was run in. Start it at the module instead: join(import.meta.dirname, …).' : ''}`,
  )
  sameLines(lines, SURVEY_1887, 'Run from another folder')

  const second = node(dir, 'main.js', { cwd: 'checks', args: ['1902'] })
  mark(second.status === 0, `Run from the checks folder, node main.js 1902 stops with:\n  ${reason(second.stderr)}`)
  sameLines(second.lines, ['Survey of 1902: 2 landmarks', '  Mount Corrin, 2914 m', '  Wenlow Pass, 1873 m'], 'Run from the checks folder')
})

test('7.2 a year with no file is an empty survey, not an error', () => {
  for (const cwd of [undefined, '.']) {
    const { lines, stderr, status } = node(dir, 'main.js', { cwd, args: ['1850'] })
    mark(status === 0, `There is no data/survey-1850.json, and node main.js 1850 stops with:\n  ${reason(stderr)}\nloadSurvey should return [] when the file is not there: existsSync(path) says whether it is.`)
    mark(lines[0] === 'Survey of 1850: 0 landmarks', `node main.js 1850 should print "Survey of 1850: 0 landmarks", and it prints "${lines[0]}".`)
  }
})

test('7.2 loadSurvey reads whichever survey is asked for, when it is asked', () => {
  // A survey the exercise has never seen, added to a copy of the data folder.
  const survey = JSON.stringify([{ id: 'ashby', name: 'Ashby Cross', elevation: 610, unit: 'm' }])
  const copy = copyExercise(dir, { 'data/survey-1921.json': survey })
  try {
    const { lines, stderr, status } = node(copy.dir, 'main.js', { cwd: '.', args: ['1921'] })
    mark(status === 0, `With a new file, data/survey-1921.json, node main.js 1921 stops with:\n  ${reason(stderr)}`)
    sameLines(lines, ['Survey of 1921: 1 landmarks', '  Ashby Cross, 610 m'], 'With a new file, data/survey-1921.json')
  } finally {
    copy.remove()
  }
})
