// 22.2 The import schema
import { z } from 'zod'

export const LandmarkSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(['peak', 'pass', 'lake', 'river', 'settlement', 'coast', 'forest']),
  east: z.number(),
  north: z.number(),
  elevation: z.number(),
  surveyed: z.string().optional(),
})

// The type is whatever the schema checks. Change the schema, and the type
// changes with it.
export type ImportedLandmark = z.infer<typeof LandmarkSchema>

export interface ImportResult {
  landmarks: ImportedLandmark[]
  problems: string[]
}

export function importLandmarks(text: string): ImportResult {
  let records: unknown
  try {
    records = JSON.parse(text)
  } catch {
    return { landmarks: [], problems: ['The file is not JSON.'] }
  }
  if (!Array.isArray(records)) {
    return { landmarks: [], problems: ['The file should hold a list of records.'] }
  }

  const landmarks: ImportedLandmark[] = []
  const problems: string[] = []
  records.forEach((record: unknown, index) => {
    const result = LandmarkSchema.safeParse(record)
    if (result.success) {
      // result.data, not record: Zod returns a new object with only the
      // properties the schema describes.
      landmarks.push(result.data)
      return
    }
    for (const issue of result.error.issues) {
      const where = issue.path.length ? `${issue.path.join('.')}: ` : ''
      problems.push(`Record ${index + 1}: ${where}${issue.message}`)
    }
  })
  return { landmarks, problems }
}
