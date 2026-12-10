// The page's entry: index.html loads this file. You do not need to change it.
import { landmarks } from './landmarks.ts'
import { renderMap } from './map.ts'

const svg = document.querySelector('svg')
if (!svg) throw new Error('This page has no <svg> to draw the map in.')
renderMap(svg, landmarks, { width: 720, height: 280 })
