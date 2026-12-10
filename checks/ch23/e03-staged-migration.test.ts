import { existsSync } from 'node:fs'
import { test } from 'vitest'
import { at, compiles, load, mark, probe, readConfig, run, source } from '../support/survey.ts'

const dir = 'exercises/ch23/e03-staged-migration'

// Where the migration has to end up. The check sets every one of these
// itself, so a tsconfig.json that switches one off cannot pass.
const STRICT = {
  strict: true,
  noImplicitAny: true,
  strictNullChecks: true,
  strictFunctionTypes: true,
  strictBindCallApply: true,
  strictPropertyInitialization: true,
  noImplicitThis: true,
  useUnknownInCatchVariables: true,
  strictBuiltinIteratorReturn: true,
  noUncheckedIndexedAccess: true,
  exactOptionalPropertyTypes: true,
  allowJs: true,
  checkJs: true,
}

test('23.3 the leaf has been renamed', () => {
  mark(existsSync(at(dir, 'src/units.ts')), 'Stage 1: src/units.js is still JavaScript. Rename it to src/units.ts and give its parameters types.')
  mark(!existsSync(at(dir, 'src/units.js')), 'There is a src/units.ts now, and src/units.js is still there beside it. Delete the JavaScript file.')
})

test('23.3 tsconfig.json has reached "strict"', () => {
  const options = readConfig(at(dir, 'tsconfig.json')).compilerOptions ?? {}
  mark(options.strict !== false, 'tsconfig.json still says "strict": false. The last stage is "strict": true.')
  const off = Object.keys(STRICT).filter((flag) => flag !== 'allowJs' && flag !== 'checkJs' && options[flag] === false)
  mark(!off.length, `tsconfig.json switches ${off.join(' and ')} off. A finished migration leaves every strict flag on.`)
  for (const flag of ['noUncheckedIndexedAccess', 'exactOptionalPropertyTypes']) {
    mark(options[flag] === true, `Stage 4 also adds "${flag}": true, as tsc --init does.`)
  }
})

test('23.3 tsc finds no errors under the strict settings', () => {
  compiles(dir, { compilerOptions: STRICT })
})

test('23.3 nothing has been silenced', () => {
  for (const file of ['src/units.js', 'src/units.ts', 'src/archive.ts', 'src/main.ts']) {
    if (!existsSync(at(dir, file))) continue
    const text = source(dir, file)
    const directive = /@ts-(ignore|expect-error|nocheck)/.exec(text)
    mark(!directive, `${file} has a // @${directive?.[0].slice(1)} comment. This folder is small enough to fix rather than silence.`)
  }
})

test('23.3 the types say what the code does, with no any', () => {
  probe(
    dir,
    {
      'probe.ts': `import { elevation, findSketch, line, sketches, type Sketch } from './src/archive.ts'
import { chainsToKm, feetToMetres } from './src/units.ts'
type _feet = Expect<Equal<typeof feetToMetres, (feet: number) => number>>
type _chains = Expect<Equal<typeof chainsToKm, (chains: number) => number>>
type _id = Expect<Equal<Sketch['id'], string>>
type _name = Expect<Equal<Sketch['name'], string>>
type _height = Expect<Equal<Sketch['heightFeet'], number | null>>
type _list = Expect<Equal<typeof sketches[number]['heightFeet'], number | null>>
const found: Sketch | undefined = findSketch('corrin')
// @ts-expect-error findSketch finds nothing for an unknown id, so its answer is not always a Sketch
const always: Sketch = findSketch('corrin')
type _elevation = Expect<Equal<typeof elevation, (id: string) => number | undefined>>
type _line = Expect<Equal<ReturnType<typeof line>, string>>
line({ id: 'tamsin', name: 'Tamsin', heightFeet: 476 })
// @ts-expect-error feet are a number, not text
feetToMetres('9560')
// @ts-expect-error an id is text
elevation(9560)
// @ts-expect-error a sketch needs a name
line({ id: 'tamsin', heightFeet: 476 })
// @ts-expect-error elevation can be undefined, so its answer is not a plain number
const metres: number = elevation('corrin')
`,
    },
    { compilerOptions: STRICT },
  )
})

test('23.3 the report prints the same three lines, and one honest one', () => {
  const { lines, stderr, status } = run(dir, 'src/main.ts')
  mark(
    !(status !== 0 && /ERR_MODULE_NOT_FOUND/.test(stderr) && /units\.js/.test(stderr)),
    "An import still names './units.js', and that file has been renamed. tsc finds units.ts for it, and Node does not: change the import to './units.ts'.",
  )
  mark(status === 0, `node src/main.ts stopped with an error:\n${stderr}`)
  const before = ['Mount Corrin: 2914 m', 'Harrow Pike: 2451 m', 'Baseline: 3.22 km']
  for (const line of before) {
    mark(lines.includes(line), `The report used to print "${line}", and a migration should not change that. It prints:\n${lines.join('\n')}`)
  }
  mark(!lines.includes('Lake Sedge: 0 m'), 'The report still says "Lake Sedge: 0 m". The sketch has no height: null became 0 in the arithmetic.')
  mark(lines[2] === 'Lake Sedge: no height recorded', `The third line should be "Lake Sedge: no height recorded", and it is "${lines[2]}".`)
  mark(lines.length === 4, `The report should have four lines, and it has ${lines.length}.`)
})

test('23.3 the two holes are closed', async () => {
  const archive = await load(dir, 'src/archive.ts')
  mark(archive.elevation('corrin') === 2914, `elevation('corrin') should still be 2914, and it is ${archive.elevation('corrin')}.`)
  let unknown: unknown
  try {
    unknown = archive.elevation('atlantis')
  } catch (error) {
    mark(false, `elevation('atlantis') should return undefined, and it throws ${error instanceof Error ? `${error.name}: ${error.message}` : String(error)}`)
  }
  mark(unknown === undefined, `elevation('atlantis') should return undefined, and it returns ${JSON.stringify(unknown)}.`)
  const sedge = archive.elevation('sedge')
  mark(sedge === undefined, `elevation('sedge') should return undefined, because the sketch has no height. It returns ${JSON.stringify(sedge)}.`)
})
