// Prints tonight's report. You do not need to change this file.
import { nightReport } from './night-report.ts'

const lines = await nightReport(['Skerry Deep', 'Holm Sound', 'Whale Reach'])
for (const line of lines) console.log(line)
