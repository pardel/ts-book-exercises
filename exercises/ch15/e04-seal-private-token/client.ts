// 15.4 Seal: the private token
//
// A field party gets an access token from the Archive office and keeps it
// in an ArchiveClient. The token is marked private, and tsc refuses
// client.token. On Monday it was in the dispatch log all the same, for
// every party to read: run main.ts (npm run field 15.4) and look.
//
// Keep the token where nothing outside the class can reach it at run time:
// not JSON.stringify, not Object.keys, not console.log, not client['token'].
// headers() must still send it. Do not change main.ts.

// The client the field parties use to send findings to the archive.
export class ArchiveClient {
  readonly party: string
  private token: string
  sent = 0

  constructor(party: string, token: string) {
    this.party = party
    this.token = token
  }

  /** The headers the archive expects on every dispatch. */
  headers(): Record<string, string> {
    return { authorization: `Guild ${this.token}`, 'x-party': this.party }
  }

  /** Records that a dispatch of this many findings went out. */
  dispatched(findings: number): void {
    this.sent += findings
  }
}
