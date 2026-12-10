// The page's entry: index.html loads this file. You do not need to change it.
import { landmarks } from './landmarks.ts'
import { renderList } from './list.ts'

const container = document.querySelector('#list')
if (!(container instanceof HTMLElement)) throw new Error('This page has no #list element to put the landmarks in.')
renderList(container, landmarks)
