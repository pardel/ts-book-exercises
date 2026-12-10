import { inspect } from 'node:util'
import { test } from 'vitest'
import { compiles, load, mark, probe, run } from '../support/survey.ts'

const dir = 'exercises/ch15/e04-seal-private-token'
const token = 'gq-41d8-77e0'

test('15.4 tsc finds no errors', () => {
  compiles(dir)
})

test('15.4 nothing outside the class can reach the token at run time', async () => {
  const { ArchiveClient } = await load(dir, 'client.ts')
  const client = new ArchiveClient('Coastal party', token)
  client.dispatched(2)

  const keys = Object.keys(client)
  mark(!keys.some((key) => client[key] === token), `Object.keys(client) is ${JSON.stringify(keys)}, and one of those properties holds the token. A TypeScript \`private\` field is an ordinary property once the types are erased.`)
  const json = JSON.stringify(client)
  mark(!json.includes(token), `JSON.stringify(client) still contains the token: ${json}`)
  // showHidden lists what console.log leaves out: properties that are not enumerable.
  mark(
    !inspect(client, { depth: 5, showHidden: true }).includes(token),
    'The token is still stored in a property of the client. console.log(client) shows it, or would if the property were enumerable: util.inspect(client, { showHidden: true }) does.',
  )
  mark(!Object.values({ ...client }).includes(token), 'A copy made with { ...client } still carries the token.')
  const reachable = Reflect.ownKeys(client).some((key) => client[key] === token)
  mark(!reachable, 'The token is still a property of the client, so client[key] can read it. Only a #private field is out of reach of every key.')

  mark(json === '{"party":"Coastal party","sent":2}', `The log line should still record the party and the count: {"party":"Coastal party","sent":2}. JSON.stringify(client) gives ${json}`)
})

test('15.4 the client still sends its token to the archive', async () => {
  const { ArchiveClient } = await load(dir, 'client.ts')
  const headers = new ArchiveClient('Coastal party', token).headers()
  mark(headers?.authorization === `Guild ${token}`, `headers().authorization should be "Guild ${token}", and it is ${JSON.stringify(headers?.authorization)}.`)
  mark(headers?.['x-party'] === 'Coastal party', `headers()['x-party'] should be "Coastal party", and it is ${JSON.stringify(headers?.['x-party'])}.`)
})

test('15.4 tsc refuses the token too, with a dot or with brackets', () => {
  probe(dir, {
    'probe.ts': `import { ArchiveClient } from './client.ts'
const client = new ArchiveClient('Coastal party', 'gq-41d8-77e0')
const party: string = client.party
const sent: number = client.sent
const headers: Record<string, string> = client.headers()
client.dispatched(2)
// @ts-expect-error the token cannot be read from outside
client.token
// @ts-expect-error not with brackets either, which a TypeScript private field allows
client['token']
// @ts-expect-error a party's name never changes
client.party = 'Inland party'
`,
  })
})

test('15.4 the dispatch log no longer shows the token', () => {
  const { stdout, stderr, status } = run(dir, 'main.ts')
  mark(status === 0, `node main.ts stopped with an error:\n${stderr}`)
  mark(!stdout.includes('lq-7f3a-91c2'), `The dispatch log still shows the token:\n${stdout}`)
  mark(stdout.includes('dispatch {"party":"Eastern field party","sent":3}'), `The log should have the line: dispatch {"party":"Eastern field party","sent":3}. main.ts printed:\n${stdout}`)
})
