// The Archive office's dispatch log: it records every client that sends
// findings. You do not need to change this file.
import { ArchiveClient } from './client.ts'

const client = new ArchiveClient('Eastern field party', 'lq-7f3a-91c2')
client.dispatched(3)

console.log(`dispatch ${JSON.stringify(client)}`)
console.log(client)
