// A field party's ledger. You do not need to change this file.
export class Ledger {
  lines = []
  isOpen = false

  open() {
    this.isOpen = true
  }

  write(line) {
    if (!this.isOpen) throw new Error('The ledger is closed')
    this.lines.push(line)
  }

  close() {
    this.isOpen = false
  }
}
