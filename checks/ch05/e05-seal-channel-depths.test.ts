import { test } from 'vitest'
import { exported, load, mark, run } from '../support/survey.ts'

const dir = 'exercises/ch05/e05-seal-channel-depths'

test('5.5 a station sounded at 0 m is charted at 0 m', async () => {
  const chartDepths = exported(await load(dir, 'chart.js'), 'chartDepths', 'chart.js')
  const got = chartDepths([{ station: 'G4', depth: 0 }])
  mark(Array.isArray(got) && got.length === 1, `chartDepths should return one line for each reading, and for one reading it returns ${JSON.stringify(got)}.`)
  mark(got[0] !== 'G4: 10.0 m', 'G4 was sounded at 0 m, and the chart still prints "G4: 10.0 m". 0 is falsy, so || throws the sounding away and takes the default.')
  mark(got[0] === 'G4: 0.0 m', `A station sounded at 0 m should be charted as "G4: 0.0 m", and it is charted as "${got[0]}".`)
})

test('5.5 a station that was not sounded is still charted at 10 m', async () => {
  const chartDepths = exported(await load(dir, 'chart.js'), 'chartDepths', 'chart.js')
  let got: string[] = []
  try {
    got = chartDepths([{ station: 'G3' }, { station: 'G6', depth: undefined }])
  } catch (error) {
    mark(false, `chartDepths threw on a station with no depth: ${(error as Error).message}\nThe default was right: a station that was not sounded is charted at 10 m.`)
  }
  mark(got[0] === 'G3: 10.0 m', `A station with no depth should still be charted at the dredged depth, "G3: 10.0 m", and it is charted as "${got[0]}".`)
  mark(got[1] === 'G6: 10.0 m', `A station whose depth is undefined should still be charted at the dredged depth, "G6: 10.0 m", and it is charted as "${got[1]}".`)
})

test('5.5 the rest of the chart has not changed', async () => {
  const module = await load(dir, 'chart.js')
  const chartDepths = exported(module, 'chartDepths', 'chart.js')
  const unsounded = exported(module, 'unsounded', 'chart.js')
  const got = chartDepths([{ station: 'G1', depth: 11.4 }, { station: 'G2', depth: 9.8 }, { station: 'G5', depth: 6.3 }])
  const want = ['G1: 11.4 m', 'G2: 9.8 m', 'G5: 6.3 m']
  want.forEach((line, i) => {
    mark(got[i] === line, `Line ${i + 1} of the chart should still be "${line}", and it is "${got[i]}".`)
  })
  const missing = unsounded([{ station: 'G3' }, { station: 'G4', depth: 0 }, { station: 'G7' }])
  mark(JSON.stringify(missing) === '["G3","G7"]', `Leave unsounded as it is: it was right. For stations G3 (no depth), G4 (0 m) and G7 (no depth) it should return ["G3","G7"], and it returns ${JSON.stringify(missing)}.`)
})

test('5.5 main.js prints the corrected chart', () => {
  const { lines, stderr, status } = run(dir, 'main.js')
  mark(status === 0, `main.js stopped with an error:\n${stderr}`)
  const want = ['G1: 11.4 m', 'G2: 9.8 m', 'G3: 10.0 m', 'G4: 0.0 m', 'G5: 6.3 m', 'Not sounded: G3']
  want.forEach((line, i) => {
    mark(lines[i] === line, `Line ${i + 1} of the printed chart should be\n  ${line}\nand it is\n  ${lines[i]}`)
  })
})
