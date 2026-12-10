// 9.1 A SurveyError with a cause: a reference solution.

export class SurveyError extends Error {
  name = 'SurveyError'

  constructor(message, { landmark, cause } = {}) {
    // Error's own constructor takes the message and the cause.
    super(message, { cause })
    this.landmark = landmark
  }
}

export function readingFor(id, text) {
  let reading
  try {
    reading = JSON.parse(text)
  } catch (error) {
    // Say what it means here, and keep what happened underneath.
    throw new SurveyError(`Unreadable reading for ${id}`, { landmark: id, cause: error })
  }
  if (typeof reading?.elevation !== 'number') {
    throw new SurveyError(`No elevation in the reading for ${id}`, { landmark: id })
  }
  return reading.elevation
}
