// 21.4 A global constant
import type { Edition } from './edition.ts'

// The import makes this file a module, and a module's declarations are its
// own. `declare global` is the way back out to the global scope.
declare global {
  const ATLAS_EDITION: Edition
}
