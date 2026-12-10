// 8.1 Wrap the scout: a reference solution.
import { sendRunner } from './runner.js'

export function scout(id) {
  return new Promise((resolve, reject) => {
    sendRunner(id, (error, report) => {
      if (error) reject(error)
      else resolve(report)
    })
  })
}
