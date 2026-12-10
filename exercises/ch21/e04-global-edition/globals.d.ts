// 21.4 A global constant
//
// setup.js puts a constant, ATLAS_EDITION, on the global object, and
// main.ts reads it as a global. Someone has declared it below, and tsc
// still says: Cannot find name 'ATLAS_EDITION'.
//
//   npx tsc -p exercises/ch21/e04-global-edition
//
// The declaration was fine until the import on the next line was added, to
// reuse the Edition type. Work out what the import changed about this
// file, and make the declaration global again. Keep the import: the type
// should be declared once, in edition.ts.
//
// Then run main.ts: npm run field 21.4
import type { Edition } from './edition.ts'

declare const ATLAS_EDITION: Edition
