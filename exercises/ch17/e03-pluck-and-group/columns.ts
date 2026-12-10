// 17.3 Pluck and group
//
// Two routines the report writers use on every table in the atlas. pluck
// takes one column out of a list of records. groupBy sorts the records into
// groups that share a value in one column. Both are typed with `any`, so
// they accept a column that does not exist and forget what they return.
//
// Give each of them two type parameters, the record type and the key:
//
//   - pluck(landmarks, 'elevation') is a number[], pluck(landmarks, 'kind')
//     is a Kind[], and pluck(landmarks, 'elevaton') is an error.
//   - groupBy(landmarks, 'kind') is a Map<Kind, Landmark[]>: each value of
//     the column, with the records that have it, in their original order.
//     groupBy(routes, 'kind') is an error, because routes have no kind.
//
// pluck works already and only needs its types. groupBy has not been
// written: write it.
//
//   npx tsc -p exercises/ch17/e03-pluck-and-group
//   npm run field 17.3

export function pluck(items: any[], key: string): any[] {
  return items.map((item) => item[key])
}

export function groupBy(items: any[], key: string): Map<any, any[]> {
  // Not surveyed yet.
  return new Map()
}
