// The landmarks the atlas knows about. You do not need to change this file.

export interface Peak {
  kind: 'peak'
  name: string
  /** Metres above sea level. */
  elevation: number
}

export interface Lake {
  kind: 'lake'
  name: string
  /** Metres at the deepest sounding. */
  depth: number
}

export interface Settlement {
  kind: 'settlement'
  name: string
  population: number
}

export type Landmark = Peak | Lake | Settlement
export type Kind = Landmark['kind']
