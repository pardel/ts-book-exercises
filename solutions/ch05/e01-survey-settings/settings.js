// 5.1 Survey settings: a reference solution.
//
// ?? keeps every value except null and undefined, so 0, false and '' survive.
// ?. stops at a missing `options` or a missing `origin` and gives undefined,
// which ?? then replaces with the default.

export function surveySettings(options) {
  return {
    decimals: options?.decimals ?? 1,
    surface: options?.surface ?? 312,
    correctForTide: options?.correctForTide ?? true,
    label: options?.label ?? 'Untitled survey',
    origin: {
      east: options?.origin?.east ?? 12,
      north: options?.origin?.north ?? 48.5,
    },
  }
}
