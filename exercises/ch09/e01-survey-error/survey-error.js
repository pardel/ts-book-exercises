// 9.1 A SurveyError with a cause
//
// A scout's reading arrives as JSON text, such as '{ "elevation": 2914 }'.
// When a reading is no good, the person who reads the message needs to know
// which landmark it was for, and what went wrong underneath.
//
// 1. Write the class SurveyError, a kind of Error:
//
//      const error = new SurveyError('Unreadable reading for harrow', { landmark: 'harrow', cause })
//
//      error instanceof Error   true
//      error.name               'SurveyError'
//      error.message            'Unreadable reading for harrow'
//      error.landmark           'harrow'
//      error.cause              the error that was passed in as `cause`
//
//    The second argument is optional, and so are both of its properties.
//
// 2. Make readingFor(id, text) return the reading's elevation, or throw:
//
//      - when the text is not JSON, a SurveyError with the message
//        `Unreadable reading for ${id}`, the landmark's id, and the error
//        that JSON.parse threw as its cause;
//      - when the reading has no `elevation` that is a number, a SurveyError
//        with the message `No elevation in the reading for ${id}` and the
//        landmark's id. There is no cause: nothing else went wrong.
//
// main.js tries three readings: npm run field 9.1

export class SurveyError {
  // Replace this class.
}

export function readingFor(id, text) {
  return JSON.parse(text).elevation
}
