// The page's entry: index.html loads this file. You do not need to change it.
import { wireFilter, type Filter } from './filter.ts'
import { landmarks } from './landmarks.ts'

const select = document.querySelector('select')
const status = document.querySelector('#status')
if (!select || !status) throw new Error('This page needs a <select> and a #status element.')

const show = (filter: Filter): void => {
  const shown = landmarks.filter((landmark) => filter === 'all' || landmark.kind === filter)
  const names = shown.map((landmark) => landmark.name).join(', ')
  status.textContent = `${shown.length} of ${landmarks.length} landmarks${names ? `: ${names}` : ''}`
}

wireFilter(select, show)
show('all')
