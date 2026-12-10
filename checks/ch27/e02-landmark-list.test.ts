// @vitest-environment jsdom
/// <reference lib="dom" />
//
// The first line asks Vitest to run this file with jsdom: a DOM written in
// JavaScript, with a `document` and elements, and no window to look at.
// Your function cannot tell the difference, so the check can call it and
// read what it built.
import { beforeEach, test } from 'vitest'
import { compiles, exported, load, mark, probe } from '../support/survey.ts'

const dir = 'exercises/ch27/e02-landmark-list'

// jsdom has no innerText. In a browser, setting it puts plain text into an
// element, as textContent does, so the check lends jsdom that much of it.
if (!('innerText' in HTMLElement.prototype)) {
  Object.defineProperty(HTMLElement.prototype, 'innerText', {
    configurable: true,
    get(this: HTMLElement) {
      return this.textContent ?? ''
    },
    set(this: HTMLElement, text: string) {
      this.textContent = text
    },
  })
}

type RenderList = (container: HTMLElement, landmarks: readonly object[]) => void

const corrin = { id: 'corrin', name: 'Mount Corrin', kind: 'peak', east: 86.2, north: 61, elevation: 2914 }
const sedge = { id: 'sedge', name: 'Lake Sedge', kind: 'lake', east: 52.7, north: 44.9, elevation: 312 }
const quay = { id: 'quay', name: 'Lantern Quay', kind: 'settlement', east: 12, north: 48.5, elevation: 4 }

let renderList: RenderList
let container: HTMLElement
beforeEach(async () => {
  renderList = exported<RenderList>(await load(dir, 'src/list.ts'), 'renderList', 'src/list.ts')
  document.body.innerHTML = '<div id="list"><p>Loading the atlas…</p></div>'
  container = document.querySelector<HTMLElement>('#list')!
})

test('27.2 tsc finds no errors', () => {
  compiles(dir)
})

test('27.2 renderList takes an element that is certainly there', () => {
  probe(dir, {
    'probe.ts': `import { landmarks } from './src/landmarks.ts'
import { renderList } from './src/list.ts'
renderList(document.createElement('div'), landmarks)
renderList(document.body, [])
// @ts-expect-error querySelector may find nothing: the caller must check before calling
renderList(document.querySelector<HTMLElement>('#list'), landmarks)
// @ts-expect-error a landmark needs all of its fields
renderList(document.body, [{ id: 'corrin', name: 'Mount Corrin' }])
type _returns = Expect<Equal<ReturnType<typeof renderList>, void>>
`,
  })
})

test('27.2 builds one list item for each landmark', () => {
  renderList(container, [corrin, sedge, quay])
  const lists = container.querySelectorAll('ul')
  mark(lists.length === 1, `After renderList, the container should hold one <ul>, and it holds ${lists.length}. The container is now:\n  ${container.innerHTML || '(empty)'}`)
  mark(container.children.length === 1, `The <ul> should be the container's only child. What was there before is still there:\n  ${container.innerHTML}`)
  const items = [...container.querySelectorAll('li')]
  mark(items.length === 3, `Three landmarks should make three <li> elements, and there are ${items.length}.`)
  const ids = items.map((item) => item.dataset.id)
  mark(ids.join() === 'corrin,sedge,quay', `Each <li> should carry its landmark's id in data-id, in the order given. The data-id values are: ${ids.map((id) => id ?? '(none)').join(', ')}.`)
  const first = items[0]
  const strong = first.querySelector('strong')
  mark(strong?.textContent === 'Mount Corrin', `The name should be in a <strong>. The first item is:\n  ${first.outerHTML}`)
  mark(first.textContent === 'Mount Corrin (peak, 2914 m)', `The first item should read "Mount Corrin (peak, 2914 m)", and it reads "${first.textContent}".`)
  mark(items[1].textContent === 'Lake Sedge (lake, 312 m)', `The second item should read "Lake Sedge (lake, 312 m)", and it reads "${items[1].textContent}".`)
})

test('27.2 a second call replaces the list', () => {
  renderList(container, [corrin, sedge, quay])
  renderList(container, [sedge])
  const items = container.querySelectorAll('li')
  mark(
    items.length === 1,
    `After renderList with three landmarks and then with one, the container should hold one <li>, and it holds ${items.length}.${items.length > 1 ? ' Replace what the container holds: do not add to it.' : ''}`,
  )
  mark(container.querySelectorAll('ul').length === 1, 'After two calls there should still be one <ul>.')
})

test('27.2 a name is text, whatever it contains', () => {
  const name = 'Corrin <script>alert("1887")</script> & <img src=x onerror=alert(1)> Sons'
  renderList(container, [{ ...corrin, name }])
  const planted = container.querySelectorAll('script, img')
  mark(
    planted.length === 0,
    `A landmark's name was read as HTML: the list now contains a <${planted[0]?.tagName.toLowerCase()}> element that came from the name. Set the name with textContent, which never parses anything.`,
  )
  const strong = container.querySelector('strong')
  mark(strong?.textContent === name, `The name should appear exactly as written, angle brackets and all. The <strong> holds: ${strong?.textContent ?? '(no <strong>)'}`)
})

test('27.2 an empty list says so', () => {
  renderList(container, [corrin])
  renderList(container, [])
  mark(container.querySelector('ul') === null, 'For an empty list there should be no <ul> at all.')
  const empty = container.querySelector('p.empty')
  mark(empty !== null && container.children.length === 1, `For an empty list the container should hold one <p class="empty">. It holds:\n  ${container.innerHTML || '(nothing)'}`)
  mark(empty.textContent === 'No landmarks to show.', `The paragraph should say "No landmarks to show.", and it says "${empty.textContent}".`)
})
