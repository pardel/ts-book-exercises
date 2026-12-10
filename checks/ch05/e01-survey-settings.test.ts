import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch05/e01-survey-settings'

const DEFAULTS = {
  decimals: 1,
  surface: 312,
  correctForTide: true,
  label: 'Untitled survey',
  origin: { east: 12, north: 48.5 },
}

const show = (value: unknown) => (value === undefined ? 'undefined' : JSON.stringify(value))

/** Call surveySettings, and fail in the reader's terms if it throws. */
function settingsFor(surveySettings: (...args: any[]) => any, call: string, ...args: unknown[]) {
  let got: any
  try {
    got = surveySettings(...args)
  } catch (error) {
    mark(false, `${call} should return the settings, and it throws: ${(error as Error).message}\nA missing options object, or a missing origin, is allowed: ?. reads through it safely.`)
  }
  mark(typeof got === 'object' && got !== null, `${call} should return a settings object, and it returns ${show(got)}.`)
  mark(typeof got.origin === 'object' && got.origin !== null, `${call} should return settings with an origin of the shape { east, north }, and its origin is ${show(got.origin)}.`)
  return got
}

/** Compare every setting with what it should be. */
function same(got: any, want: typeof DEFAULTS, call: string, why = '') {
  const pairs: Array<[string, unknown, unknown]> = [
    ['decimals', got.decimals, want.decimals],
    ['surface', got.surface, want.surface],
    ['correctForTide', got.correctForTide, want.correctForTide],
    ['label', got.label, want.label],
    ['origin.east', got.origin.east, want.origin.east],
    ['origin.north', got.origin.north, want.origin.north],
  ]
  for (const [setting, has, should] of pairs) {
    mark(has === should, `${call}\n  should have ${setting}: ${show(should)}\n  and it has ${setting}: ${show(has)}${why ? `\n  ${why}` : ''}`)
  }
}

test('5.1 fills in every default when no options are given', async () => {
  const surveySettings = exported(await load(dir, 'settings.js'), 'surveySettings', 'settings.js')
  same(settingsFor(surveySettings, 'surveySettings()'), DEFAULTS, 'surveySettings()')
  same(settingsFor(surveySettings, 'surveySettings({})', {}), DEFAULTS, 'surveySettings({})')
})

test('5.1 keeps the settings a party gives', async () => {
  const surveySettings = exported(await load(dir, 'settings.js'), 'surveySettings', 'settings.js')
  const options = { decimals: 2, surface: 145, correctForTide: true, label: 'Tamsin Mere', origin: { east: 40.1, north: 52.2 } }
  same(settingsFor(surveySettings, `surveySettings(${show(options)})`, options), options, `surveySettings(${show(options)})`)
})

test('5.1 keeps 0, false and the empty string: they are choices, not gaps', async () => {
  const surveySettings = exported(await load(dir, 'settings.js'), 'surveySettings', 'settings.js')
  const why = 'This value is falsy, and it is still a real choice. || replaces every falsy value; ?? replaces only null and undefined.'
  const cases: Array<[object, Partial<typeof DEFAULTS>]> = [
    [{ decimals: 0 }, { decimals: 0 }],
    [{ surface: 0 }, { surface: 0 }],
    [{ correctForTide: false }, { correctForTide: false }],
    [{ label: '' }, { label: '' }],
    [{ origin: { east: 0, north: 0 } }, { origin: { east: 0, north: 0 } }],
  ]
  for (const [options, changed] of cases) {
    const call = `surveySettings(${show(options)})`
    same(settingsFor(surveySettings, call, options), { ...DEFAULTS, ...changed }, call, why)
  }
})

test('5.1 treats null and undefined as not given', async () => {
  const surveySettings = exported(await load(dir, 'settings.js'), 'surveySettings', 'settings.js')
  const gaps = { decimals: null, surface: undefined, correctForTide: null, label: undefined }
  same(settingsFor(surveySettings, 'surveySettings({ decimals: null, surface: undefined, correctForTide: null, label: undefined })', gaps), DEFAULTS, 'surveySettings({ decimals: null, surface: undefined, correctForTide: null, label: undefined })', 'null and undefined both mean "not given".')
})

test('5.1 copes with half an origin, and with none', async () => {
  const surveySettings = exported(await load(dir, 'settings.js'), 'surveySettings', 'settings.js')
  const cases: Array<[object, { east: number; north: number }]> = [
    [{ origin: { east: 52.7 } }, { east: 52.7, north: 48.5 }],
    [{ origin: { north: 44.9 } }, { east: 12, north: 44.9 }],
    [{ origin: null }, { east: 12, north: 48.5 }],
    [{ origin: {} }, { east: 12, north: 48.5 }],
  ]
  for (const [options, origin] of cases) {
    const call = `surveySettings(${show(options)})`
    same(settingsFor(surveySettings, call, options), { ...DEFAULTS, origin }, call)
  }
})

test('5.1 leaves the party\'s options as they were', async () => {
  const surveySettings = exported(await load(dir, 'settings.js'), 'surveySettings', 'settings.js')
  const options = { decimals: 0 }
  const got = settingsFor(surveySettings, 'surveySettings({ decimals: 0 })', options)
  mark(got !== options, 'surveySettings should return a new object, and it returns the options object it was given.')
  mark(JSON.stringify(options) === '{"decimals":0}', `surveySettings should not change the options it is given. They started as {"decimals":0} and are now ${show(options)}.`)
})
