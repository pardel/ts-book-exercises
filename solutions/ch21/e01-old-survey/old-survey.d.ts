// 21.1 A declaration for the old survey
//
// Types for old-survey.js, written by reading it. Nothing checks this file
// against the JavaScript: if one changes, change the other.

/** Where every height is measured from. */
export const datum: string

/**
 * The height of a landmark in metres. The JavaScript looks the id up in an
 * object, so an id it does not have gives undefined.
 */
export function heightOf(id: string): number | undefined

/** One line about a landmark, in metres or in feet. */
export function describe(
  landmark: { name: string; elevation: number },
  options?: { unit?: 'm' | 'ft' },
): string
