import { test } from 'vitest'
import { attempt, did, show } from '../support/ch09.ts'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch09/e01-survey-error'

test('9.1 a SurveyError is an Error with a name, a landmark and a cause', async () => {
  const SurveyError = exported<new (message: string, options?: object) => any>(await load(dir, 'survey-error.js'), 'SurveyError', 'survey-error.js')
  const cause = new SyntaxError('the reason underneath')
  const error = new SurveyError('Unreadable reading for harrow', { landmark: 'harrow', cause })
  const isError: boolean = error instanceof Error
  mark(isError, 'A SurveyError should be a kind of Error: class SurveyError extends Error. Without that it has no stack trace, and `instanceof Error` is false for it.')
  mark(error instanceof SurveyError, 'new SurveyError(...) should be an instance of SurveyError. Does the constructor return something else?')
  mark(error.message === 'Unreadable reading for harrow', `The message should be the first argument, "Unreadable reading for harrow", and it is ${show(error.message)}. Pass it on with super(message, ...).`)
  mark(error.name === 'SurveyError', `error.name should be 'SurveyError', and it is ${show(error.name)}. The name is what is printed before the message, and a subclass inherits 'Error' unless it says otherwise.`)
  mark(error.landmark === 'harrow', `error.landmark should be 'harrow', the landmark in the second argument, and it is ${show(error.landmark)}.`)
  mark(error.cause === cause, `error.cause should be the error passed in as \`cause\`, and it is ${show(error.cause)}. Error's own constructor takes it: super(message, { cause }).`)
  mark(typeof error.stack === 'string' && error.stack.startsWith('SurveyError: Unreadable reading for harrow'), `The stack trace should begin "SurveyError: Unreadable reading for harrow", and it begins "${String(error.stack).split('\n')[0]}".`)

  const plain = attempt(() => new SurveyError('No ledger'))
  mark(!plain.threw, `new SurveyError('No ledger'), with no second argument, ${did(plain)}. Give the second parameter a default: { landmark, cause } = {}.`)
  mark(!plain.threw && plain.value.landmark === undefined && plain.value.cause === undefined, 'With no second argument, a SurveyError should have no landmark and no cause.')
})

test('9.1 readingFor returns the elevation of a good reading', async () => {
  const readingFor = exported(await load(dir, 'survey-error.js'), 'readingFor', 'survey-error.js')
  const good = attempt(() => readingFor('corrin', '{ "elevation": 2914 }'))
  mark(!good.threw && good.value === 2914, `readingFor('corrin', '{ "elevation": 2914 }') should return 2914, and it ${did(good)}.`)
  const zero = attempt(() => readingFor('greymouth', '{ "elevation": 0 }'))
  mark(!zero.threw && zero.value === 0, `readingFor('greymouth', '{ "elevation": 0 }') should return 0, and it ${did(zero)}. Sea level is a height: check the type of the elevation, not its truthiness.`)
})

test('9.1 readingFor wraps a JSON failure in a SurveyError, and keeps the cause', async () => {
  const module = await load(dir, 'survey-error.js')
  const readingFor = exported(module, 'readingFor', 'survey-error.js')
  const result = attempt(() => readingFor('harrow', '{ elevation: 2451 }'))
  mark(result.threw, `readingFor('harrow', '{ elevation: 2451 }') should throw, because the text is not JSON, and it ${did(result)}.`)
  const error = result.error
  mark(
    error instanceof module.SurveyError,
    `For text that is not JSON, readingFor should throw a SurveyError, and it threw ${show(error)}. Catch what JSON.parse throws and throw a SurveyError in its place.`,
  )
  mark(error.message === 'Unreadable reading for harrow', `The message should be "Unreadable reading for harrow", and it is "${error.message}".`)
  mark(error.landmark === 'harrow', `The error's landmark should be 'harrow', and it is ${show(error.landmark)}.`)
  mark(
    error.cause instanceof SyntaxError,
    `The error's cause should be the SyntaxError that JSON.parse threw, and it is ${show(error.cause)}. Without it, nobody can tell what was wrong with the text.`,
  )
})

test('9.1 readingFor throws a SurveyError when there is no elevation', async () => {
  const module = await load(dir, 'survey-error.js')
  const readingFor = exported(module, 'readingFor', 'survey-error.js')
  for (const text of ['{ "elevaton": 312 }', '{ "elevation": "312" }']) {
    const result = attempt(() => readingFor('sedge', text))
    mark(result.threw, `readingFor('sedge', '${text}') should throw, because the reading has no elevation that is a number, and it ${did(result)}.`)
    const error = result.error
    mark(error instanceof module.SurveyError, `For a reading with no elevation, readingFor should throw a SurveyError, and it threw ${show(error)}.`)
    mark(
      !(error.cause instanceof module.SurveyError),
      `readingFor('sedge', '${text}') threw "${error.message}", and its cause is your own SurveyError, "${error.cause?.message}". That error was thrown inside the try block, so your catch block caught it and wrapped it as if JSON.parse had failed. Keep only JSON.parse in the try, and check the elevation after it.`,
    )
    mark(error.message === 'No elevation in the reading for sedge', `The message should be "No elevation in the reading for sedge", and it is "${error.message}".`)
    mark(error.landmark === 'sedge', `The error's landmark should be 'sedge', and it is ${show(error.landmark)}.`)
    mark(error.cause === undefined, `Nothing else went wrong, so this error should have no cause, and its cause is ${show(error.cause)}.`)
  }
})
