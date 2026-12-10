// 27.3 A typed filter
//
// The atlas room has a <select> that chooses which kind of landmark to
// show. tsc reports that this file's parameters have no types. Give them
// types, and write the two functions:
//
//   isFilter(value)
//     A type guard: takes a string, and says whether it is a Filter, which
//     is 'all' or one of the KINDS. This is the border check. A select's
//     value is a string that came from the page's HTML, and the page in
//     index.html has an option that is not a kind of landmark at all.
//
//   wireFilter(select, onChange)
//     Takes an HTMLSelectElement and a callback that is given a Filter and
//     returns nothing. It listens for the select's 'change' event. Each
//     time, it reads the select's value: if the value is a Filter it calls
//     onChange with it, and if not it does nothing. It calls nothing until
//     the first change.
//
// Read the value from the select you were given (it is the event's
// currentTarget, and you already hold it with its type), not from
// event.target, which is wherever the event started. And no `as`: once
// isFilter has checked the value, tsc knows what it is.
//
// Then try it, including the last option:
//
//   cd exercises/ch27/e03-typed-filter && npx vite
import { KINDS, type Kind } from './landmarks.ts'

/** What the filter control can ask for: one kind of landmark, or all of them. */
export type Filter = Kind | 'all'

export function isFilter(value) {
  // TODO
}

export function wireFilter(select, onChange) {
  // TODO
}
