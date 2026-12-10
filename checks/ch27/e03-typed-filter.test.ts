// @vitest-environment jsdom
/// <reference lib="dom" />
//
// Run with jsdom, so that there is a document to build a <select> in and
// events to dispatch on it.
import { beforeEach, test } from 'vitest'
import { compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch27/e03-typed-filter'

type WireFilter = (select: HTMLSelectElement, onChange: (filter: string) => void) => void

/** A <select> like the page's, with one option the atlas does not know. */
function makeSelect(): HTMLSelectElement {
  const select = document.createElement('select')
  for (const value of ['all', 'peak', 'lake', 'settlement', 'volcano']) {
    const option = document.createElement('option')
    option.value = value
    option.textContent = value
    select.append(option)
  }
  document.body.append(select)
  return select
}

/** What a browser does when the reader picks an option. */
function choose(select: HTMLSelectElement, value: string): void {
  select.value = value
  select.dispatchEvent(new Event('change', { bubbles: true }))
}

let wireFilter: WireFilter
let isFilter: (value: string) => boolean
let calls: string[]
const record = (filter: string) => void calls.push(filter)
beforeEach(async () => {
  const module = await load(dir, 'src/filter.ts')
  wireFilter = exported<WireFilter>(module, 'wireFilter', 'src/filter.ts')
  isFilter = exported(module, 'isFilter', 'src/filter.ts')
  document.body.replaceChildren()
  calls = []
})

test('27.3 tsc finds no errors', () => {
  compiles(dir)
})

test('27.3 the types say what the control is and what the callback is given', () => {
  probe(dir, {
    'probe.ts': `import { isFilter, wireFilter, type Filter } from './src/filter.ts'
declare const select: HTMLSelectElement
declare const input: HTMLInputElement
declare const value: string
wireFilter(select, (filter) => {
  type _filter = Expect<Equal<typeof filter, Filter>>
})
type _returns = Expect<Equal<ReturnType<typeof wireFilter>, void>>
// @ts-expect-error the callback is given a Filter, not a number
wireFilter(select, (filter: number) => {})
// @ts-expect-error a text input is not a select
wireFilter(input, () => {})
// @ts-expect-error querySelector may find nothing: the caller must check first
wireFilter(document.querySelector('select'), () => {})
if (isFilter(value)) {
  type _narrowed = Expect<Equal<typeof value, Filter>>
}
// @ts-expect-error isFilter checks text from the page, not numbers
isFilter(42)
`,
  })
})

test('27.3 isFilter accepts the kinds and "all", and nothing else', () => {
  for (const value of ['all', 'peak', 'pass', 'lake', 'river', 'settlement', 'coast', 'forest']) {
    mark(isFilter(value) === true, `isFilter('${value}') should be true, and it is ${String(isFilter(value))}.`)
  }
  for (const value of ['volcano', '', 'Peak', 'peaks', 'ALL']) {
    mark(isFilter(value) === false, `isFilter('${value}') should be false, and it is ${String(isFilter(value))}.`)
  }
})

test('27.3 a change calls back with the chosen filter', () => {
  const select = makeSelect()
  wireFilter(select, record)
  mark(calls.length === 0, `wireFilter should call nothing until the select changes, and it has already called onChange with '${calls[0]}'.`)
  choose(select, 'peak')
  mark(calls.length > 0, 'After a change event on the select, onChange has not been called. Is the listener on the "change" event?')
  mark(calls.join() === 'peak', `Choosing "peak" should call onChange once, with 'peak'. It was called with: ${calls.map((call) => `'${call}'`).join(', ')}.`)
  choose(select, 'all')
  choose(select, 'lake')
  mark(calls.join() === 'peak,all,lake', `Choosing peak, then all, then lake should call onChange with each in turn. It was called with: ${calls.join(', ')}. Read the value when the event happens, not when the filter is wired.`)
})

test('27.3 a value that is not a filter is ignored', () => {
  const select = makeSelect()
  wireFilter(select, record)
  choose(select, 'volcano')
  mark(calls.length === 0, `The page's "volcano" option is not a kind of landmark, and onChange was called with '${calls[0]}' all the same. Check the value with isFilter before passing it on.`)
  choose(select, 'peak')
  mark(calls.join() === 'peak', 'After an ignored value, the next real choice should still call onChange.')
})

test('27.3 each filter reads its own select, wherever the event started', () => {
  const first = makeSelect()
  const second = makeSelect()
  const fromSecond: string[] = []
  wireFilter(first, record)
  wireFilter(second, (filter) => void fromSecond.push(filter))
  choose(second, 'lake')
  mark(calls.length === 0 && fromSecond.join() === 'lake', 'With two selects wired, a change on the second should call only the second callback, with the second select\'s value.')

  // An event that starts on an <option> and bubbles up to the select: its
  // target is the option, and its currentTarget is the select.
  first.value = 'peak'
  const option = first.querySelector('option[value="settlement"]')!
  option.dispatchEvent(new Event('change', { bubbles: true }))
  mark(
    calls.join() === 'peak',
    `A change event that bubbled up from an <option> inside the select should report the select's value, 'peak'. onChange was called with: ${calls.map((call) => `'${call}'`).join(', ') || '(nothing)'}. event.target is where the event started; the select you were given is where the listener is.`,
  )
})
