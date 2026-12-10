// Reports on two pages of the ledger. You do not need to change this file.
import { report } from './ledger.ts'

const pages = ['[1873, 820, 145]', '[2914, "2451", 312]']

for (const page of pages) {
  try {
    console.log(`${page}  ${report(page)}`)
  } catch (error) {
    // Under strict, a caught error is unknown: anything can be thrown.
    console.log(`${page}  Refused. ${String(error)}`)
  }
}
