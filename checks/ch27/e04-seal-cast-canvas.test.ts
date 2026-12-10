// @vitest-environment jsdom
/// <reference lib="dom" />
//
// Run with jsdom, so that the check can put different pages in front of
// drawRelief: one where #map is a canvas, and several where it is not.
import { afterEach, beforeEach, test } from 'vitest'
import { code, compiles, exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch27/e04-seal-cast-canvas'

type DrawRelief = (peaks: readonly object[]) => number

const peaks = [
  { name: 'Mount Corrin', x: 488, y: 76, elevation: 2914 },
  { name: 'Harrow Pike', x: 448, y: 108, elevation: 2451 },
]

// jsdom has canvas elements and no drawing behind them, so the check
// supplies a drawing context that only writes down the discs it is asked for.
let arcs: number[][]
const realGetContext = HTMLCanvasElement.prototype.getContext
let drawRelief: DrawRelief
beforeEach(async () => {
  drawRelief = exported<DrawRelief>(await load(dir, 'src/relief.ts'), 'drawRelief', 'src/relief.ts')
  arcs = []
  const context = new Proxy(
    {},
    {
      get: (_target, method) => (method === 'arc' ? (...args: number[]) => void arcs.push(args) : () => undefined),
      set: () => true,
    },
  )
  HTMLCanvasElement.prototype.getContext = (() => context) as unknown as typeof realGetContext
})
afterEach(() => {
  HTMLCanvasElement.prototype.getContext = realGetContext
})

/** Call drawRelief on a page, and return the error it throws, if any. */
function drawOn(html: string): { drawn?: number; error?: unknown } {
  document.body.innerHTML = html
  try {
    return { drawn: drawRelief(peaks) }
  } catch (error) {
    return { error }
  }
}

function describeError(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error)
}

/** The other case: fail unless drawRelief refused, with a message of its own that names #map. */
function refuses(html: string, page: string): void {
  const { drawn, error } = drawOn(html)
  mark(error !== undefined, `On ${page}, drawRelief returned ${drawn} as if nothing were wrong. It should throw an Error that says what is wrong with #map.`)
  const message = error instanceof Error ? error.message : ''
  mark(
    !/is not a function|Cannot read properties/.test(message),
    `On ${page}, drawRelief still crashes where it uses the canvas:\n\n  ${describeError(error)}\n\nCheck what querySelector found before using it.`,
  )
  mark(error instanceof Error && message.includes('#map'), `On ${page}, drawRelief should throw an Error whose message names #map. It threw:\n\n  ${describeError(error)}`)
  mark(arcs.length === 0, `On ${page}, drawRelief drew ${arcs.length} discs before it noticed. Check first, then draw.`)
}

test('27.4 tsc finds no errors', () => {
  compiles(dir)
})

test('27.4 on a page where #map is a canvas, it draws every peak', () => {
  const { drawn, error } = drawOn('<canvas id="map" width="720" height="280"></canvas>')
  mark(error === undefined, `On a page where #map is a <canvas>, drawRelief should work, and it throws:\n\n  ${describeError(error)}`)
  mark(arcs.length === 2, `With two peaks, drawRelief should draw two discs on the canvas, and it drew ${arcs.length}.`)
  mark(drawn === 2, `drawRelief should return the number of peaks it drew, 2, and it returned ${drawn}.`)
  mark(arcs[0][0] === 488 && arcs[0][1] === 76, 'The first disc should be centred on Mount Corrin, at x 488 and y 76. Leave the drawing as it was.')
})

test('27.4 in the atlas room, where #map is an <svg>, it says so', () => {
  refuses('<svg id="map" viewBox="0 0 720 280"></svg>', 'the atlas room\'s page, where #map is an <svg>')
})

test('27.4 on a page where #map is a <div>, it says so', () => {
  refuses('<div id="map"></div>', 'a page where #map is a <div>')
})

test('27.4 on a page with no #map, it says so', () => {
  refuses('<p>No map today.</p>', 'a page with no #map')
})

/** Code with the text of its strings taken out, so that the words of an error message are not read as code. */
function withoutStrings(text: string): string {
  let out = ''
  // What the scan is inside: '`' for a template's text, '{' for a ${ … } or a block within one.
  const inside: string[] = []
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (inside.at(-1) === '`') {
      if (c === '\\') i++
      else if (c === '`') out += inside.pop()
      else if (c === '$' && text[i + 1] === '{') {
        inside.push('{')
        out += '${'
        i++
      }
    } else if (c === "'" || c === '"') {
      let end = i + 1
      while (end < text.length && text[end] !== c && text[end] !== '\n') end += text[end] === '\\' ? 2 : 1
      out += c + c
      i = end
    } else {
      if (c === '`') inside.push('`')
      else if (c === '{' && inside.length) inside.push('{')
      else if (c === '}' && inside.length) inside.pop()
      out += c
    }
  }
  return out
}

test('27.4 tsc is told nothing it cannot check', () => {
  const text = withoutStrings(code(dir, 'src/relief.ts'))
  mark(!/\bas\s+HTMLCanvasElement\b/.test(text), 'relief.ts still says `as HTMLCanvasElement`. That tells tsc what #map is without looking. instanceof looks.')
  mark(!/<\s*HTMLCanvasElement\s*>/.test(text), 'relief.ts gives querySelector a type argument, <HTMLCanvasElement>. That is the same unchecked claim as the cast, in a different place.')
  mark(!/\bas\s+(any|unknown)\b/.test(text) && !/[\w)\]]!\./.test(text), 'relief.ts still overrules tsc, with `as` or with `!`. Narrow the value with instanceof instead.')
})
