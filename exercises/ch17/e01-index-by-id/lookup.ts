// 17.1 Index by id
//
// atlas looks things up by id all day: landmarks, routes, and whatever the
// other guilds bring. indexById builds the lookup table. It was written in
// a hurry, with `any`, so everything that comes out of the table is `any`
// too, and main.ts has a misspelt property that tsc cannot see.
//
// Make indexById generic:
//
//   - It takes an array of any type that has an `id: string`, and of
//     nothing else: an array of numbers is an error.
//   - It returns a Map from id to that same type, so that
//     indexById(landmarks).get('corrin') is a Landmark | undefined and
//     indexById(routes).get('quay-sedge') is a Route | undefined.
//   - No `any` is left.
//
// Then run tsc, which will find the mistake in main.ts. Fix that as well.
//
//   npx tsc -p exercises/ch17/e01-index-by-id
//   npm run field 17.1

export function indexById(items: any[]): Map<string, any> {
  const index = new Map<string, any>()
  for (const item of items) index.set(item.id, item)
  return index
}
