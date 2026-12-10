// 5.1 Survey settings
//
// A sounding survey starts from a settings object. Field parties fill in the
// settings they care about and leave out the rest. Write `surveySettings`,
// which takes a party's options and returns the complete settings: the
// party's value where it gave one, and the Guild's default where it did not.
//
//   setting          default            what it is
//   decimals         1                  decimal places printed on the chart
//   surface          312                height of the water's surface in metres
//                                       (Lake Sedge, where most soundings are made)
//   correctForTide   true               whether depths are corrected for the tide
//   label            'Untitled survey'  the title printed on the chart
//   origin.east      12                 where the survey's own grid starts:
//   origin.north     48.5               Lantern Quay, unless the party says otherwise
//
// A setting counts as "not given" when it is missing, undefined or null, and
// only then. These are all real choices, and must survive:
//
//   decimals: 0             whole metres
//   surface: 0              sea level, for the Greywater's mouth
//   correctForTide: false   there is no tide on a lake
//   label: ''               a chart with no title
//
// The party may give half an origin ({ origin: { east: 52.7 } }), no origin,
// `origin: null`, or no options at all: surveySettings() returns every default.
//
// The result always has this shape:
//
//   { decimals, surface, correctForTide, label, origin: { east, north } }
//
// It is a new object. The party's options are left exactly as they were.
//
// main.js prints three examples: npm run field 5.1

export function surveySettings(options) {
  // Replace this line: it hands the options back with nothing filled in.
  return options
}
