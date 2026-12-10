import { test } from 'vitest'
import { attempt, did, show } from '../support/ch09.ts'
import { at, copyExercise, exported, load, mark, run } from '../support/survey.ts'

const dir = 'exercises/ch09/e05-seal-empty-ledger'

// The ledgers the check uses, whatever is in your ledgers folder.
const files = {
  'ledgers/coastal.json': '[\n  { "id": "quay", "elevation": 4 },\n  { "id": "greymouth", "elevation": 0 },\n  { "id": "saltreach", "elevation": 38 }\n]\n',
  'ledgers/ironfell.json': '[\n  { "id": "corrin", "elevation": 2914 },\n  { "id": "harrow", elevation: 2451 },\n  { "id": "wenlow", "elevation": 1873 }\n]\n',
  'ledgers/not-a-list.json': '{ "party": "Ashen Flats", "entries": 12 }\n',
  'ledgers/a-folder.json/note.txt': 'A folder where a ledger should be.\n',
}

/** Run `work` with readLedger and summary from a copy of the exercise that has the check's ledgers. */
async function withLedgers(work: (tools: { readLedger: Function; summary: Function; path: (name: string) => string; copy: string }) => void) {
  const copy = copyExercise(dir, files)
  try {
    const module = await load(copy.dir, 'ledger.js')
    work({
      readLedger: exported(module, 'readLedger', 'ledger.js'),
      summary: exported(module, 'summary', 'ledger.js'),
      path: (name) => at(copy.dir, 'ledgers', name),
      copy: copy.dir,
    })
  } finally {
    copy.remove()
  }
}

test('9.5 a ledger that is there is read, highest entry first', async () => {
  await withLedgers(({ readLedger, summary, path }) => {
    const entries = attempt(() => readLedger(path('coastal.json')))
    mark(!entries.threw && Array.isArray(entries.value) && entries.value.length === 3, `readLedger should return the three entries of the Coastal ledger, and it ${did(entries)}.`)
    mark(!entries.threw && entries.value[0].id === 'saltreach', 'The entries should still be sorted, highest first: Saltreach Head, at 38 m, leads the Coastal ledger.')
    const line = attempt(() => summary('Coastal', path('coastal.json')))
    mark(!line.threw && line.value === 'Coastal: 3 entries', `summary('Coastal', ...) should return "Coastal: 3 entries", and it ${did(line)}.`)
  })
})

test('9.5 a ledger that has not been filed yet is still an empty list', async () => {
  await withLedgers(({ readLedger, summary, path }) => {
    const entries = attempt(() => readLedger(path('northern.json')))
    mark(
      !entries.threw && Array.isArray(entries.value) && entries.value.length === 0,
      `There is no northern.json, and readLedger ${did(entries)}. A missing file is the one failure the party was right about: it should still give an empty list. Its error has the code 'ENOENT'.`,
    )
    const line = attempt(() => summary('Northern Sounds', path('northern.json')))
    mark(!line.threw && line.value === 'Northern Sounds: 0 entries', `summary for a party with no ledger should return "Northern Sounds: 0 entries", and it ${did(line)}.`)
  })
})

test('9.5 a ledger that is there and cannot be read is an error, not an empty list', async () => {
  await withLedgers(({ readLedger, path }) => {
    const damaged = attempt(() => readLedger(path('ironfell.json')))
    mark(
      damaged.threw,
      `ironfell.json has three entries and a mistake on its third line, and readLedger ${did(damaged)}. The catch block turns JSON.parse's SyntaxError into "no entries". Handle the missing file, and rethrow everything else.`,
    )
    mark(damaged.error instanceof Error, `readLedger should throw an Error object for a damaged ledger, and it threw ${show(damaged.error)}.`)
    // What JSON.parse says about the damaged ledger. An error that passes it on, in any of three ways, will do.
    const parse = attempt(() => JSON.parse(files['ledgers/ironfell.json']))
    const said: string = parse.threw ? parse.error.message : ''
    const reason = damaged.error instanceof SyntaxError ? damaged.error : damaged.error.cause
    mark(
      reason instanceof SyntaxError || String(damaged.error.message).includes(said),
      `For a damaged ledger, readLedger should throw the SyntaxError from JSON.parse, or an error with that SyntaxError as its cause, so that the reader can find the mistake. It threw ${show(damaged.error)}, with ${reason === undefined ? 'no cause' : `the cause ${show(reason)}`}.`,
    )

    const wrongShape = attempt(() => readLedger(path('not-a-list.json')))
    mark(
      wrongShape.threw,
      `not-a-list.json holds an object, not a list of entries, and readLedger ${did(wrongShape)}. The TypeError from entries.sort was swallowed too: a catch block that returns a default hides the bugs in its own try block.`,
    )

    const folder = attempt(() => readLedger(path('a-folder.json')))
    mark(folder.threw, `a-folder.json is a folder, not a file, and readLedger ${did(folder)}. Only the error with the code 'ENOENT' means "no ledger yet".`)
  })
})

test('9.5 the nightly summary says which ledger is damaged', async () => {
  await withLedgers(({ copy }) => {
    const { lines, status } = run(copy, 'main.js')
    mark(lines[0] === 'Coastal: 3 entries', `The first line of the summary should be "Coastal: 3 entries", and it is "${lines[0]}".`)
    mark(lines[1] !== 'Ironfell: 0 entries', 'The summary still says "Ironfell: 0 entries" for a ledger with three entries and a mistake in it.')
    mark(lines[1]?.startsWith('Ironfell: the ledger could not be read.'), `The second line should report that the Ironfell ledger could not be read, and it is "${lines[1]}".`)
    mark(lines[2] === 'Northern Sounds: 0 entries', `The third line should be "Northern Sounds: 0 entries", and it is "${lines[2]}".`)
    mark(status === 1, `With a damaged ledger, the summary should exit with code 1, and it exits with ${status}.`)
  })
})
