// 22.2 The import schema
//
// The Northern Sounds party sends its landmarks as a JSON file, typed in
// by hand on the boat: data/northern-sounds.json. At the moment
// importLandmarks believes every word of it. Run it: npm run field 22.2
//
//   1. Make LandmarkSchema a Zod schema for one record:
//        id, name       strings
//        kind           one of 'peak', 'pass', 'lake', 'river',
//                       'settlement', 'coast', 'forest'
//        east, north    numbers (kilometres on the Guild grid)
//        elevation      a number (metres)
//        surveyed       a string, and optional: the date of the survey
//      ImportedLandmark is already derived from the schema, so the type
//      follows whatever the schema says.
//
//   2. Make importLandmarks check the file with the schema:
//        - `landmarks` holds the records that pass, as the schema returns
//          them, in the order of the file. A property the schema does not
//          describe, such as Sounding Tarn's `depth`, is not a problem: it
//          is left out of what the schema returns.
//        - `problems` holds one line for each thing wrong, such as
//            Record 3: elevation: Invalid input: expected number, received string
//          That is the record's number, counting from 1, then the path of
//          the issue, then its message.
//        - If the text is not JSON, or is JSON for something other than a
//          list, there are no landmarks and one problem that says so.
//      It never throws: one bad record should not lose the party's day.
import { z } from 'zod'

export const LandmarkSchema = z.unknown()

export type ImportedLandmark = z.infer<typeof LandmarkSchema>

export interface ImportResult {
  landmarks: ImportedLandmark[]
  problems: string[]
}

export function importLandmarks(text: string): ImportResult {
  // Replace this: at the moment every record is accepted.
  return { landmarks: JSON.parse(text), problems: [] }
}
