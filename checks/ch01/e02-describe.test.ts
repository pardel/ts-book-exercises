import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch01/e02-describe'

test('1.2 describe returns one line about a landmark', async () => {
  const module = await load(dir, 'survey.js')
  const describe = exported(module, 'describe', 'survey.js')
  const cases: Array<[object, string]> = [
    [{ name: 'Mount Corrin', kind: 'peak', elevation: 2914 }, 'Mount Corrin (peak, 2914 m)'],
    [{ name: 'Lake Sedge', kind: 'lake', elevation: 312 }, 'Lake Sedge (lake, 312 m)'],
    [{ name: 'Greywater Mouth', kind: 'coast', elevation: 0 }, 'Greywater Mouth (coast, 0 m)'],
  ]
  for (const [landmark, want] of cases) {
    const got = describe(landmark)
    mark(typeof got === 'string', `describe should return a string, and it returned ${String(got)}. Did it print instead of returning?`)
    mark(got === want, `describe(${JSON.stringify(landmark)})\n  should return ${JSON.stringify(want)}\n  and it returns ${JSON.stringify(got)}`)
  }
})
