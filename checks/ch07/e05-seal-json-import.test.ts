import { test } from 'vitest'
import { node, reason } from '../support/ch07.ts'
import { code, copyExercise, mark } from '../support/survey.ts'

const dir = 'exercises/ch07/e05-seal-json-import'

test('7.5 Node loads the gazetteer and prints the index', () => {
  const { lines, stderr, status } = node(dir, 'main.js')
  mark(
    status === 0,
    `node main.js stops with:\n  ${reason(stderr)}${/ERR_IMPORT_ATTRIBUTE_MISSING/.test(stderr) ? '\nNode will not guess what a file that is not JavaScript holds. The import has to say what it expects.' : ''}`,
  )
  const want = [
    'Harrow Pike (peak), 78.9 E 55.3 N',
    'Lake Sedge (lake), 52.7 E 44.9 N',
    'Lantern Quay (settlement), 12.0 E 48.5 N',
    'Mount Corrin (peak), 86.2 E 61.0 N',
    'Wenlow Pass (pass), 81.5 E 58.1 N',
  ]
  mark(lines.length === want.length, `main.js should print ${want.length} lines, and it prints ${lines.length}.`)
  want.forEach((line, i) => {
    mark(lines[i] === line, `Line ${i + 1} of the index should be\n  ${line}\nand it is\n  ${lines[i]}`)
  })
})

test('7.5 the index is made from landmarks.json, whatever is in it', () => {
  const others = JSON.stringify([
    { id: 'tamsin', name: 'Tamsin', kind: 'settlement', east: 40.1, north: 52.2 },
    { id: 'ashby', name: 'Ashby Cross', kind: 'settlement', east: 120.4, north: 37.8 },
  ])
  const copy = copyExercise(dir, { 'landmarks.json': others })
  try {
    const { lines, stderr, status } = node(copy.dir, 'main.js')
    mark(status === 0, `With a different landmarks.json, node main.js stops with:\n  ${reason(stderr)}`)
    mark(
      lines.join('|') === 'Ashby Cross (settlement), 120.4 E 37.8 N|Tamsin (settlement), 40.1 E 52.2 N',
      `With a landmarks.json that holds Tamsin and Ashby Cross, the index should be\n  Ashby Cross (settlement), 120.4 E 37.8 N\n  Tamsin (settlement), 40.1 E 52.2 N\nand it is\n  ${lines.join('\n  ')}`,
    )
  } finally {
    copy.remove()
  }
})

test('7.5 the gazetteer still imports its landmarks, for the bundler', () => {
  const text = code(dir, 'gazetteer.js')
  mark(!/node:fs|['"]fs['"]|readFile/.test(text), 'gazetteer.js reads the file with node:fs, which does not exist in the atlas viewer. Keep the import, and say what kind of file it imports.')
  mark(!/node:module|\brequire\s*\(/.test(text), 'gazetteer.js gets the landmarks with require, which is Node\'s and does not exist in the atlas viewer. Keep the import, and say what kind of file it imports.')
  // Any form of import will do: a default import, { default as … }, or import().
  mark(/\bimport\b[^'"]*['"]\.\/landmarks\.json['"]/.test(text), "gazetteer.js should still import the landmarks from './landmarks.json'.")
})
