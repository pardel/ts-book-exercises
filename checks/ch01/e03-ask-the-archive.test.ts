import { test } from 'vitest'
import { copyExercise, mark, run, source } from '../support/survey.ts'

const dir = 'exercises/ch01/e03-ask-the-archive'

test('1.3 answers with the landmark named on the command line', () => {
  for (const [id, want] of [
    ['corrin', 'Mount Corrin (peak, 2914 m)'],
    ['sedge', 'Lake Sedge (lake, 312 m)'],
    ['quay', 'Lantern Quay (settlement, 4 m)'],
  ]) {
    const { stdout, stderr, status } = run(dir, 'main.js', { args: [id] })
    mark(stdout.trim() === want, `node main.js ${id}\n  should print ${want}\n  and it prints ${stdout.trim() || '(nothing)'}${stderr ? `\n  stderr: ${stderr.trim()}` : ''}`)
    mark(status === 0, `node main.js ${id} should succeed, with exit code 0, and it exits with ${status}.`)
  }
})

test('1.3 explains how to use it when there is no id', () => {
  const { stdout, stderr, status } = run(dir, 'main.js')
  mark(stderr.trim() === 'Usage: node main.js <landmark id>', `node main.js, with no id, should print the usage line to stderr. stderr was:\n  ${stderr.trim() || '(nothing)'}`)
  mark(stdout.trim() === '', `node main.js, with no id, should print nothing to stdout. It printed:\n  ${stdout.trim()}`)
  mark(status === 1, `node main.js, with no id, should exit with code 1, and it exits with ${status}.`)
})

test('1.3 lists the ids from the archive when the id is unknown', () => {
  const { stdout, stderr, status } = run(dir, 'main.js', { args: ['atlantis'] })
  const want = 'No landmark with the id atlantis. Try: corrin, harrow, wenlow, sedge, quay'
  mark(stderr.trim() === want, `node main.js atlantis should print to stderr:\n  ${want}\nstderr was:\n  ${stderr.trim() || '(nothing)'}`)
  mark(stdout.trim() === '', `node main.js atlantis should print nothing to stdout. It printed:\n  ${stdout.trim()}`)
  mark(status === 1, `node main.js atlantis should exit with code 1, and it exits with ${status}.`)
})

test('1.3 reads the list of ids from the archive, not from a copy', () => {
  // Add a landmark to a copy of the archive, and ask the copy for it.
  const archive = source(dir, 'archive.js').replace(']', "  { id: 'fellmouth', name: 'Fellmouth', kind: 'settlement', elevation: 820 },\n]")
  const copy = copyExercise(dir, { 'archive.js': archive })
  try {
    const found = run(copy.dir, 'main.js', { args: ['fellmouth'] })
    mark(found.stdout.trim() === 'Fellmouth (settlement, 820 m)', 'When a landmark is added to archive.js, main.js should find it without any other change.')
    const missing = run(copy.dir, 'main.js', { args: ['nowhere'] })
    mark(missing.stderr.includes('quay, fellmouth'), 'When a landmark is added to archive.js, the list of ids in the message should include it.')
  } finally {
    copy.remove()
  }
})
