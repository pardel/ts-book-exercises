// 15.4 Seal: the private token, fixed.

// The client the field parties use to send findings to the archive.
export class ArchiveClient {
  readonly party: string
  // `private token` was a note to tsc, erased before the code ran: at run
  // time the token was an ordinary property. A #private field is not a
  // property at all, and JavaScript itself refuses to let anything outside
  // the class reach it.
  #token: string
  sent = 0

  constructor(party: string, token: string) {
    this.party = party
    this.#token = token
  }

  /** The headers the archive expects on every dispatch. */
  headers(): Record<string, string> {
    return { authorization: `Guild ${this.#token}`, 'x-party': this.party }
  }

  /** Records that a dispatch of this many findings went out. */
  dispatched(findings: number): void {
    this.sent += findings
  }
}
