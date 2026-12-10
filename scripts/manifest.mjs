#!/usr/bin/env node
// Builds survey/manifest.json from survey/parts.json and one file per chapter
// in survey/chapters/. The manifest is what the survey board, the book's
// sidebar and the survey plan read; the chapter files are what you edit.
//
//   npm run manifest            rebuild survey/manifest.json
//   npm run manifest -- --check fail if it is out of date (used by verify)
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = join(dirname(fileURLToPath(import.meta.url)), '..')

export function buildManifest() {
  const parts = JSON.parse(readFileSync(join(repo, 'survey/parts.json'), 'utf8'))
  const dir = join(repo, 'survey/chapters')
  const chapters = readdirSync(dir)
    .filter((name) => /^ch\d+\.json$/.test(name))
    .map((name) => JSON.parse(readFileSync(join(dir, name), 'utf8')))
    .sort((a, b) => a.n - b.n)
  return JSON.stringify({ parts, chapters }, null, 2) + '\n'
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const target = join(repo, 'survey/manifest.json')
  const text = buildManifest()
  if (process.argv.includes('--check')) {
    const current = existsSync(target) ? readFileSync(target, 'utf8') : ''
    if (current !== text) {
      console.error('survey/manifest.json is out of date. Run: npm run manifest')
      process.exit(1)
    }
  } else {
    writeFileSync(target, text)
    console.log('Wrote survey/manifest.json')
  }
}
